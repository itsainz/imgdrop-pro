import * as common from "./common";
import * as tools from "./tools";
import * as upload from "./upload";
import * as account from "./account";
import * as misc from "./misc";

const pt = { ...common.pt, ...tools.pt, ...upload.pt, ...account.pt, ...misc.pt };
const en: Record<keyof typeof pt, string> = { ...common.en, ...tools.en, ...upload.en, ...account.en, ...misc.en };

export const dictionaries = { pt, en } as const;
export type MessageKey = keyof typeof pt;
