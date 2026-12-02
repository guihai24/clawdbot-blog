// 量线上首页真实体感：移动端(4G+CPU×4) / 桌面端 的 LCP、总传输、请求数、JS/CSS 体积
import { chromium } from 'playwright';

const URL = process.env.PROBE_URL || 'https://www.clawbie.de5.net/';


async function measure(browser, label, viewport, ua, cpu) {
  const ctx = await browser.newContext({ viewport, userAgent: ua });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 40,
    downloadThroughput: Math.round(1.6 * 1024 * 1024 / 8), uploadThroughput: Math.round(750 * 1024 / 8),
  });
  if (cpu) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });

  const stats = { bytes: 0, requests: 0, js: 0, css: 0, html: 0 };
  page.on('response', async (res) => {
    try {
      const buf = await res.body();
      const size = buf.length;
      stats.bytes += size;
      stats.requests += 1;
      const t = res.request().resourceType();
      if (t === 'script') stats.js += size;
      else if (t === 'stylesheet') stats.css += size;
      else if (t === 'document') stats.html += size;
    } catch {}
  });

  await page.goto(URL, { waitUntil: 'load', timeout: 120000 });
  const vitals = await page.evaluate(() => new Promise((resolve) => {
    const out = { lcp: null };
    try {
      new PerformanceObserver((list) => {
        const e = list.getEntries().at(-1);
        if (e) out.lcp = Math.round(e.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch (err) {}
    setTimeout(() => resolve(out), 3000);
  }));
  await page.waitForTimeout(1500);
  await ctx.close();
  const kb = (n) => (n / 1024).toFixed(0);
  console.log(`${label}: LCP=${vitals.lcp}ms | 总传输=${kb(stats.bytes)}KB | 请求=${stats.requests} | HTML=${kb(stats.html)}KB | JS=${kb(stats.js)}KB | CSS=${kb(stats.css)}KB`);
}

// LOCAL=1 时把域名映射到本机，绕开 CDN/网络抖动，测的是站点自身
const args = process.env.LOCAL === '1'
  ? ['--host-resolver-rules=MAP www.clawbie.de5.net 127.0.0.1', '--ignore-certificate-errors']
  : [];
const browser = await chromium.launch({ args });
await measure(browser, '移动端 390×844 (4G/CPU×4)', { width: 390, height: 844 },
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1', 4);
await measure(browser, '桌面端 1440×900', { width: 1440, height: 900 },
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 0);
await browser.close();
