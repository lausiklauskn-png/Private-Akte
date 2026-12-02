// Typen der App für den übernommenen Sprachkern (sprache.mjs ist byte-gleich mit Pin; diese Datei gehört der App).
export const SPRACHEN: [string, string][];
export function kennt(code: string): boolean;
export function sprachName(code: string): string;
export function text(code: string, de: string, en: string): string;
export function fuelle(muster: string, ...werte: unknown[]): string;
export function gebiet(code: string): string;
