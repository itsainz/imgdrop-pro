"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import DropZone from "@/components/upload/DropZone";
import UploadOptionsBar from "@/components/upload/UploadOptionsBar";
import UploadQueue from "@/components/upload/UploadQueue";
import UrlModal from "@/components/upload/UrlModal";
import HistoryDrawer from "@/components/history/HistoryDrawer";
import ToolsSuite from "@/components/tools/ToolsSuite";
import ApiDocs from "@/components/api/ApiDocs";
import AuthModal from "@/components/auth/AuthModal";
import UserProfileModal from "@/components/auth/UserProfileModal";
import PricingModal from "@/components/monetization/PricingModal";
import FeedbackModal from "@/components/feedback/FeedbackModal";
import { UploadOptions, UploadQueueItem, UploadedImageMetadata, UserAccount } from "@/types";
import { saveToLocalHistory } from "@/lib/historyStore";
import { getCurrentUser, upgradeUserToPro, syncSupabaseSession } from "@/lib/userStore";
import { compressImageClient } from "@/lib/clientImageTools";
import { nanoid } from "nanoid";
import { CheckCircle2, Sparkles, X, MessageSquarePlus } from "lucide-react";
import { upload as vercelBlobUpload } from "@vercel/blob/client";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"upload" | "tools" | "api" | "history">("upload");
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [showProSuccessBanner, setShowProSuccessBanner] = useState(false);

  useEffect(() => {
    const update = () => setCurrentUser(getCurrentUser());
    update();
    window.addEventListener("user-auth-changed", update);

    // Check if user just returned from Stripe Checkout
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("checkout") === "success") {
        const sessionId = params.get("session_id");
        const cleanUrl = () =>
          window.history.replaceState({}, document.title, window.location.pathname);

        if (!sessionId) {
          cleanUrl();
        } else {
          // Never trust the query string alone: the server verifies the Stripe session first.
          fetch(`/api/checkout?session_id=${encodeURIComponent(sessionId)}`)
            .then((res) => res.json())
            .then(async (data) => {
              if (data?.verified) {
                upgradeUserToPro();
                await syncSupabaseSession();
                setCurrentUser(getCurrentUser());
                setShowProSuccessBanner(true);
              }
              cleanUrl();
            })
            .catch(() => cleanUrl());
        }
      }
    }

    return () => window.removeEventListener("user-auth-changed", update);
  }, []);

  // Upload options
  const [options, setOptions] = useState<UploadOptions>({
    expiration: "never",
    outputFormat: "original",
    stripExif: true,
    maxDimension: undefined,
    quality: 85,
  });

  // Upload queue
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);

  // Add files to queue and start uploading
  const handleFilesSelected = (files: File[]) => {
    const newItems: UploadQueueItem[] = files.map((file) => ({
      id: nanoid(10),
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
      progress: 0,
      status: "idle",
    }));

    setQueue((prev) => [...newItems, ...prev]);

    // Process each file
    newItems.forEach((item) => {
      uploadSingleFile(item, options);
    });
  };

  const uploadSingleFile = async (item: UploadQueueItem, opts: UploadOptions) => {
    if (!item.file) return;

    setQueue((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, status: "uploading", progress: 20 } : x))
    );

    try {
      let fileToUpload = item.file;
      let targetName = item.file.name;
      let targetMime = item.file.type || "image/png";

      // 1. Client-Side instant format conversion & optimization
      if (opts.outputFormat && opts.outputFormat !== "original" && !item.file.type.includes("svg")) {
        try {
          setQueue((prev) =>
            prev.map((x) =>
              x.id === item.id ? { ...x, progress: 35 } : x
            )
          );

          const clientConv = await compressImageClient(item.file, {
            quality: opts.quality || 85,
            format: opts.outputFormat as "webp" | "jpeg" | "png" | "avif",
            maxDimension: opts.maxDimension,
          });

          const ext = opts.outputFormat === "jpeg" ? "jpg" : opts.outputFormat;
          const baseName = item.file.name.substring(0, item.file.name.lastIndexOf(".")) || item.file.name;
          targetName = `${baseName}.${ext}`;
          targetMime = clientConv.blob.type || `image/${opts.outputFormat}`;
          fileToUpload = new File([clientConv.blob], targetName, { type: targetMime });

          // Update preview and name in queue
          setQueue((prev) =>
            prev.map((x) =>
              x.id === item.id
                ? { ...x, name: targetName, size: fileToUpload.size, previewUrl: clientConv.blobUrl }
                : x
            )
          );
        } catch (clientErr) {
          console.warn("Client pre-conversion skipped, falling back to server sharp:", clientErr);
        }
      }

      setQueue((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, progress: 60 } : x))
      );

      let result: UploadedImageMetadata;

      // 2. Upload: If file > 4.5MB (even after conversion), use direct Vercel Blob client upload
      if (fileToUpload.size > 4.5 * 1024 * 1024) {
        try {
          const blob = await vercelBlobUpload(targetName, fileToUpload, {
            access: "public",
            handleUploadUrl: "/api/blob/upload",
          });

          // Register in metadata
          const regRes = await fetch("/api/blob/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              url: blob.url,
              filename: targetName,
              size: fileToUpload.size,
              mimeType: targetMime,
              expiration: opts.expiration,
              userId: currentUser?.id,
            }),
          });
          const rawRegText = await regRes.text();
          let regData: any = {};
          try {
            regData = JSON.parse(rawRegText);
          } catch {}
          if (!regRes.ok) {
            throw new Error(regData?.error || rawRegText || "Falha ao registrar imagem no servidor.");
          }
          result = regData.image;
        } catch (blobErr: any) {
          console.error("Direct upload error:", blobErr);
          const rawMsg = blobErr?.message || "";
          if (rawMsg.toLowerCase().includes("client token") || rawMsg.toLowerCase().includes("failed to retrieve")) {
            throw new Error(
              "Vercel Blob não conectado. No painel da Vercel, acesse Storage -> imgdrop-pro-blob -> Connect Project -> selecione imgdrop-pro."
            );
          }
          throw new Error(
            blobErr?.message || `Falha no upload direto: ${(fileToUpload.size / 1024 / 1024).toFixed(1)}MB.`
          );
        }
      } else {
        const formData = new FormData();
        formData.append("file", fileToUpload);
        formData.append("expiration", opts.expiration);
        formData.append("outputFormat", opts.outputFormat);
        formData.append("stripExif", String(opts.stripExif));
        if (opts.maxDimension) {
          formData.append("maxDimension", String(opts.maxDimension));
        }
        if (opts.quality) {
          formData.append("quality", String(opts.quality));
        }
        if (currentUser?.id) {
          formData.append("userId", currentUser.id);
        }

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const rawText = await res.text();
        let data: any = {};
        try {
          data = JSON.parse(rawText);
        } catch {
          // not valid json
        }

        if (!res.ok) {
          if (res.status === 413) {
            throw new Error(
              `Arquivo de ${(fileToUpload.size / 1024 / 1024).toFixed(1)}MB excede o limite serverless da Vercel (4.5MB). Ative o Vercel Blob na aba Storage da Vercel para uploads de até 32MB.`
            );
          }
          throw new Error(data?.error || rawText || `Erro no upload (Status ${res.status}).`);
        }

        result = data.image;
      }

      // Save to local history
      saveToLocalHistory(result);

      // Update item in queue
      setQueue((prev) =>
        prev.map((x) =>
          x.id === item.id
            ? { ...x, status: "success", progress: 100, result }
            : x
        )
      );
    } catch (err: any) {
      setQueue((prev) =>
        prev.map((x) =>
          x.id === item.id
            ? {
                ...x,
                status: "error",
                errorMessage: err?.message || "Falha ao processar arquivo.",
              }
            : x
        )
      );
    }
  };

  // Handle URL import
  const handleImportUrl = async (remoteUrl: string) => {
    setIsUploading(true);
    const tempId = nanoid(10);

    const newItem: UploadQueueItem = {
      id: tempId,
      sourceUrl: remoteUrl,
      previewUrl: remoteUrl,
      name: remoteUrl.substring(remoteUrl.lastIndexOf("/") + 1) || "imported_image",
      size: 0,
      progress: 25,
      status: "uploading",
    };

    setQueue((prev) => [newItem, ...prev]);

    try {
      const res = await fetch("/api/fetch-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: remoteUrl,
          expiration: options.expiration,
          outputFormat: options.outputFormat,
          stripExif: options.stripExif,
          maxDimension: options.maxDimension,
          quality: options.quality,
          userId: currentUser?.id,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Erro ao importar imagem da URL.");
      }

      const result: UploadedImageMetadata = data.image;
      saveToLocalHistory(result);

      setQueue((prev) =>
        prev.map((x) =>
          x.id === tempId
            ? {
                ...x,
                status: "success",
                name: result.filename,
                size: result.size,
                progress: 100,
                result,
              }
            : x
        )
      );
    } catch (err: any) {
      setQueue((prev) =>
        prev.map((x) =>
          x.id === tempId
            ? {
                ...x,
                status: "error",
                errorMessage: err?.message || "Falha ao importar imagem remota.",
              }
            : x
        )
      );
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteItem = async (queueId: string) => {
    const item = queue.find((x) => x.id === queueId);
    if (item?.result) {
      try {
        await fetch(`/api/images/${item.result.id}?token=${item.result.deleteToken}`, {
          method: "DELETE",
        });
      } catch (err) {
        console.error("Delete error:", err);
      }
    }
    setQueue((prev) => prev.filter((x) => x.id !== queueId));
  };

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text flex flex-col font-sans selection:bg-brand-emerald/30 selection:text-white">
      {/* Header */}
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === "history") {
            setIsHistoryOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onOpenPricing={() => setIsPricingModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col items-center">
        {activeTab === "upload" && (
          <div className="w-full max-w-4xl flex flex-col items-center gap-8">
            {/* PRO Welcome Celebratory Banner */}
            {showProSuccessBanner && (
              <div className="w-full p-4 rounded-2xl bg-gradient-to-r from-brand-emerald/20 via-teal-500/20 to-brand-cyan/20 border border-brand-emerald/40 flex items-center justify-between gap-4 animate-fade-in shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-emerald flex items-center justify-center text-dark-bg font-black shadow-md">
                    <Sparkles className="w-5 h-5 text-dark-bg" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      Parabéns! Sua conta agora é ImgDrop PRO!
                    </h4>
                    <p className="text-xs text-dark-muted">
                      Imagens de até 32 MB e links permanentes sem expiração liberados.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowProSuccessBanner(false)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-dark-card border border-dark-border text-dark-muted hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Hero Title */}
            <div className="text-center flex flex-col items-center max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-card border border-dark-border text-[11px] font-medium text-dark-muted mb-4 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-brand-emerald animate-pulse" />
                <span>ImgDrop Pro • Hospedagem Rápida, Privativa e Sem Anúncios</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-dark-text leading-[1.15]">
                Arraste & Solte para Gerar{" "}
                <span className="bg-gradient-to-r from-brand-emerald via-teal-300 to-brand-cyan bg-clip-text text-transparent">
                  URLs Diretas
                </span>{" "}
                Instantaneamente
              </h1>

              <p className="text-sm sm:text-base text-dark-muted mt-3 max-w-xl">
                Hospedagem em nuvem de alta performance com geração de links diretos, Markdown, HTML, BBCode e QR Code. Sem anúncios, com remoção de metadados EXIF e suporte a uploads em lote.
              </p>

              {/* Quick perks */}
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-4 text-xs text-dark-muted font-medium">
                <span className="flex items-center gap-1.5 text-dark-text">
                  <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                  Até 32MB por arquivo
                </span>
                <span className="flex items-center gap-1.5 text-dark-text">
                  <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                  Limpeza de GPS e EXIF
                </span>
                <span className="flex items-center gap-1.5 text-dark-text">
                  <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                  Compatível com Vercel & R2
                </span>
              </div>
            </div>

            {/* Options Bar */}
            <UploadOptionsBar options={options} onChange={setOptions} />

            {/* Drop Zone */}
            <DropZone
              onFilesSelected={handleFilesSelected}
              onOpenUrlModal={() => setIsUrlModalOpen(true)}
              isUploading={isUploading}
              activeFormat={options.outputFormat}
            />

            {/* Upload Queue / Results */}
            <UploadQueue
              queue={queue}
              onClearQueue={() => setQueue([])}
              onDeleteItem={handleDeleteItem}
            />
          </div>
        )}

        {/* Tools tab */}
        {activeTab === "tools" && <ToolsSuite />}

        {/* API tab */}
        {activeTab === "api" && <ApiDocs />}
      </main>

      {/* URL Import Modal */}
      <UrlModal
        isOpen={isUrlModalOpen}
        onClose={() => setIsUrlModalOpen(false)}
        onSubmit={handleImportUrl}
      />

      {/* History Slide-over Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={() => {
          setCurrentUser(getCurrentUser());
        }}
      />

      {/* Profile Modal */}
      {currentUser && (
        <UserProfileModal
          user={currentUser}
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          onOpenPricing={() => setIsPricingModalOpen(true)}
        />
      )}

      {/* Pricing / Monetization Modal */}
      <PricingModal
        isOpen={isPricingModalOpen}
        onClose={() => setIsPricingModalOpen(false)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onUpgradeSuccess={() => {
          setCurrentUser(getCurrentUser());
        }}
      />

      {/* User Bug Reporting & Feedback Modal */}
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
      />

      {/* Floating Feedback & Help Button */}
      <button
        type="button"
        onClick={() => setIsFeedbackModalOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-dark-card/95 hover:bg-dark-surface border border-dark-border hover:border-brand-emerald/50 text-dark-text hover:text-brand-emerald shadow-2xl backdrop-blur-md transition-all group scale-100 hover:scale-105"
        title="Reportar problema ou enviar sugestão"
      >
        <div className="w-2 h-2 rounded-full bg-brand-emerald animate-pulse" />
        <MessageSquarePlus className="w-4 h-4 text-brand-emerald" />
        <span className="text-xs font-semibold hidden sm:inline">Ajuda / Feedback</span>
      </button>

      {/* Footer */}
      <Footer onOpenFeedback={() => setIsFeedbackModalOpen(true)} />
    </div>
  );
}
