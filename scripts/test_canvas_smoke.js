import puppeteer from 'puppeteer';

const port = Number(process.env.BOT_PORT ?? 3001);
const browser = await puppeteer.launch({
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox']
});

try {
  const page = await browser.newPage();
  page.on('console', (msg) => console.log(`[page:${msg.type()}] ${msg.text()}`));
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto(`http://localhost:${port}/bot.html`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.__gloobyBotReady === true', { timeout: 10000 });
  const result = await page.evaluate(() => {
    const canvas = document.getElementById('glooby-canvas');
    const ctx = canvas.getContext('2d');
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let nonBlank = 0;
    for (let i = 0; i < pixels.length; i += 4 * 500) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      if (r < 245 || g < 245 || b < 245) nonBlank += 1;
    }
    return {
      width: canvas.width,
      height: canvas.height,
      nonBlank,
      ready: window.__gloobyBotReady === true
    };
  });
  console.log(JSON.stringify(result, null, 2));
  if (!result.ready || result.nonBlank < 20) {
    throw new Error('Canvas smoke test failed.');
  }
} finally {
  await browser.close();
}
