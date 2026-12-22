// Kern-Stand der App, die gerade geprüft wird (aus ihrem gebauten Paket). Proben, die eine fertige Liste vorgeben, müssen genau diesen Stand merken lassen: sonst ordnet die App
// sie beim Start neu ein und die vorgegebenen unsicheren Felder verschwinden. Ein fest eingetragener Wert war nach jeder Kern-Änderung falsch – und gegen alte Stände immer.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
export function kernStand(wurzel) {
  const ordner = join(wurzel, "app/assets"), da = new Set(readdirSync(ordner).filter((f) => /^index-.*\.js$/.test(f)).flatMap((f) => [...readFileSync(join(ordner, f), "utf8").matchAll(/["`](2\.28\.\d+)["`]/g)].map((m) => m[1])));
  if (da.size !== 1) throw new Error(`Kern-Stand in ${ordner} nicht eindeutig: ${[...da].join(", ") || "keiner"}`);
  return [...da][0];
}
