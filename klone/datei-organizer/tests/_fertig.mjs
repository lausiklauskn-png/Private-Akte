// Hilfe für Proben mit Hülle (0.4.60): der Übergabe-Knopf auf der Seite der Akte gibt nur noch Fertiges – darum erst sieben und bestätigen wie ein Mensch,
// dann das Ziel bestätigen und die Seite der Akte öffnen. Die Seite muss Rückfragen annehmen (p.on("dialog", …)).
export async function fertigUndZurAkte(p) {
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);
  for (let i = 0; i < 12; i++) {
    const ds = p.locator("[data-durchsieben]:not([disabled])").first(), au = p.locator("[data-alle-uebernehmen]").first();
    if (await au.count()) await au.click().catch(() => {}); else if (await ds.count()) await ds.click().catch(() => {}); else break;
    await p.waitForTimeout(400);
  }
  const alle = p.locator("[data-bestaetigen-alle]"); if (await alle.count() && !(await alle.isChecked())) await alle.click();
  await p.waitForTimeout(300); await p.locator("[data-ziel-bestaetigen]").first().click({ timeout: 1500 }).catch(() => {});
  await p.evaluate(() => { location.hash = "akte"; }); await p.waitForTimeout(400);
}
