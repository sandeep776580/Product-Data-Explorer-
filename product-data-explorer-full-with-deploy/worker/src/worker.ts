/**
 * Improved worker skeleton:
 * - listens to BullMQ jobs
 * - before crawling, checks robots.txt for crawling allowance
 * - uses PlaywrightCrawler to extract data with configurable selectors (WorldOfBooks example)
 *
 * NOTE: Always respect robots.txt and Terms of Service. Test with care.
 */
import { PlaywrightCrawler } from 'crawlee';
import { Worker, Queue } from 'bullmq';
import IORedis from 'ioredis';
import axios from 'axios';
import fetch from 'node-fetch';
import URL from 'url';

const redisUrl = process.env.REDIS_URL || 'redis://redis:6379';
const backendUrl = process.env.BACKEND_URL || 'http://backend:3001';
const redis = new IORedis(redisUrl);
const queue = new Queue('scrape', { connection: redis });

// Example selectors for WorldOfBooks product pages (may need tuning)
const SELECTORS = {
  title: 'h1', // main title
  price: '.product-price, .price, .price-block', // common price selectors (CSS OR fallback)
  description: '#product_description, .product-description, meta[name="description"]',
  image: '.product-image img, .gallery img'
};

async function robotsAllows(url) {
  try {
    const parsed = new URL.URL(url);
    const robotsUrl = `${parsed.protocol}//${parsed.hostname}/robots.txt`;
    const res = await fetch(robotsUrl);
    if (!res.ok) return true;
    const txt = await res.text();
    // very simple check: if disallow contains path prefix, block
    const lines = txt.split('\n').map(l => l.trim());
    const disallows = lines.filter(l => l.toLowerCase().startsWith('disallow:')).map(l => l.split(':')[1].trim());
    const path = parsed.pathname;
    for (const d of disallows) {
      if (d === '/') return false;
      if (d && path.startsWith(d)) return false;
    }
    return true;
  } catch (e) {
    console.warn('robots check failed', e.message);
    return true;
  }
}

async function runCrawlerFor(jobData) {
  const { url, productId } = jobData;
  if (!url) return;

  const allowed = await robotsAllows(url);
  if (!allowed) {
    console.warn('Crawling disallowed by robots.txt for', url);
    return;
  }

  const crawler = new PlaywrightCrawler({
    maxRequestsPerCrawl: 1,
    maxConcurrency: 2,
    requestHandlerTimeoutSecs: 60,
    async requestHandler({ page, request, log }) {
      log.info('Crawling', request.url);
      const title = await page.locator(SELECTORS.title).innerText().catch(()=>null);
      // try multiple price selectors
      let priceText = null;
      for (const sel of (SELECTORS.price||'').split(',')) {
        const s = sel.trim();
        if (!s) continue;
        priceText = await page.locator(s).innerText().catch(()=>null);
        if (priceText) break;
      }
      // description fallback to meta
      let description = await page.locator(SELECTORS.description).innerText().catch(()=>null);
      if (!description) {
        description = await page.locator('meta[name="description"]').getAttribute('content').catch(()=>null);
      }
      // image
      let image = await page.locator(SELECTORS.image).first().getAttribute('src').catch(()=>null);

      // normalize price
      let priceNum = null;
      if (priceText) {
        const m = priceText.replace(/[^0-9.]/g, '');
        if (m) priceNum = Number(m);
      }

      // post update to backend
      try {
        await axios.post(`${backendUrl}/api/v1/worker/complete`, {
          productId,
          updated: {
            title: title || undefined,
            description: description || undefined,
            price: priceNum || undefined,
            image_url: image || undefined
          }
        });
      } catch (e) {
        log.error('Failed to send update to backend', e.message);
      }
    }
  });

  await crawler.run([url]);
}

async function startWorker() {
  console.log('Starting worker (BullMQ)');
  const worker = new Worker('scrape', async job => {
    console.log('Job received', job.id, job.data);
    await runCrawlerFor(job.data);
  }, { connection: redis });

  worker.on('completed', job => console.log('Job completed', job.id));
  worker.on('failed', (job, err) => console.error('Job failed', job?.id, err));
}

startWorker().catch(e => { console.error(e); process.exit(1); });
