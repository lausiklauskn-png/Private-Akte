// Typen der App für den übernommenen Sprachkern (modellablage.mjs ist byte-gleich mit Pin; diese Datei gehört der App).
import type { Stufe } from "./spracherkennung.mjs";
export type Paket = { art: string; ordner: string; unter: string; name: string; modell: string; revision: string; gross: Record<string, [string, number]>; klein: string[] };
export type Nativ = {
  basis: string; url(p: string): string; stand(): Promise<{ gewaehlt: boolean; ort?: string; schreiben?: boolean; binaer?: boolean }>;
  wahl(): Promise<{ ort?: string }>; info(p: string): Promise<{ da: boolean; groesse: number }>; pruefsumme(p: string): Promise<string>;
  liesText(p: string): Promise<string | null>; schreibeText(p: string, t: string): Promise<void>; loeschen(p: string): Promise<unknown>;
};
export const WHISPER_ORDNER: string;
export const BEDEUTUNG_ORDNER: string;
export const STUFEN_ORDNER: Record<Stufe, string>;
export const ANDROID_BASIS: string;
export class PinFehler extends Error {}
export function paket(art: Stufe | "bedeutung"): Paket;
export function paketGroesse(p: Paket): number;
export function hfUrl(p: Paket, datei: string, host?: string): string;
export function liesmichText(ordner: string, stand?: { apps?: string[]; geladen?: Record<string, string> }): string;
export function liesmichLesen(t: string): { apps: string[]; geladen: Record<string, string> };
export function eintragen(nativ: Nativ, ordner: string, app: string, o?: { unter?: string; von?: string | null }): Promise<unknown>;
export function andereApps(nativ: Nativ, ordner: string, app: string): Promise<string[]>;
export function geladenVon(nativ: Nativ, p: Paket): Promise<string>;
export function vorhanden(nativ: Nativ, p: Paket): Promise<"ja" | "nein" | "falsch">;
export function holen(nativ: Nativ, p: Paket, o: { app: string; quelle: (d: string) => Promise<Response> | Response; fortschritt?: (a: number, g: number, t: number) => void }): Promise<"vorhanden" | "geladen">;
export function entfernen(nativ: Nativ, p: Paket, app: string): Promise<void>;
export function umziehen(nativ: Nativ, p: Paket, o: { app: string; cache: Cache | null; urls?: (d: string) => string[]; fortschritt?: (a: number, g: number, t: number) => void }): Promise<"umgezogen" | "vorhanden" | "nichts">;
export function nativAndroid(g?: unknown): Nativ | null;
export function mikroErlaubnis(o?: { wo?: string; schluessel?: string; vorher?: () => void }): Promise<boolean>;
export function weiterNachStart(o: { schluessel: string }): { wo: string; zeit: number } | null;
