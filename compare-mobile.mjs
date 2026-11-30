import { chromium } from "playwright";
const run = async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto("http://localhost:8080/annonces", { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForFunction(() => [...document.querySelectorAll("img")].every((i) => i.complete && i.naturalWidth > 0), { timeout: 15000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: "/tmp/mob-A-jointif.png" });

  // Variante B : cartes espacées sur mobile (simulation CSS)
  await page.addStyleTag({ content: `
    @media (max-width: 639px) {
      .grid.grid-cols-1 { display: flex; flex-direction: column; gap: 20px; border: none !important; }
      .grid.grid-cols-1 > a { border: 1px solid var(--color-border, #d8d0bf) !important; }
    }
  `});
  await page.waitForTimeout(300);
  await page.screenshot({ path: "/tmp/mob-B-espace.png" });
  await browser.close();
  console.log("2 variantes capturées");
};
run();
