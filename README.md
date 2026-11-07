<div align="center">

# ImgDrop Pro

**Hospedagem de imagens com link direto, snippets de compartilhamento e ferramentas de imagem, com foco em privacidade.**

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

[Abrir o site](https://imgdrop.edencorp.pro/)

</div>

---

## O que é

Você envia uma imagem e recebe um link direto na hora, já limpo de dados de localização. Sem cadastro para o básico.

## Funcionalidades

- **Envio**: arrastar e soltar, colar da área de transferência (`Ctrl + V`), importar por URL (com proteção SSRF) e upload em lote.
- **Formatos de compartilhamento**: link direto, Markdown, HTML, BBCode e QR Code em PNG.
- **Privacidade e segurança**: remoção de EXIF/GPS, sanitização de SVG (DOMPurify), expiração configurável (1 hora a permanente) e exclusão por token.
- **Ferramentas**: compressor com comparador antes/depois, conversor de formatos (PNG, JPG, WebP, AVIF, SVG) e inspetor de metadados.
- **Contas e planos**: login com Google, GitHub ou e-mail, chaves de API REST e planos Grátis e PRO.

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Sharp, Supabase (auth e banco), Vercel Blob / Cloudflare R2 (armazenamento), Stripe (assinaturas).

## Status e licença

Projeto em desenvolvimento. Não há licença open source definida: todos os direitos reservados.
