import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const chromePath = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  let file = path.join(distDir, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
  if (!fs.existsSync(file)) {
    file = path.join(distDir, 'index.html');
  }
  const ext = path.extname(file);
  res.setHeader('Content-Type', mime[ext] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});

server.listen(4173, async () => {
  console.log('Test server ready at http://localhost:4173');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('http://localhost:4173', { waitUntil: 'networkidle0' });
  console.log('Page title:', await page.title());

  // Test 1: Gate rendered
  const gateTitle = await page.$eval('.gate-title', (el) => el.textContent);
  console.log('Gate title:', gateTitle);

  // Type correct code: 15 / 09 / 2021
  const inputs = await page.$$('.code-field input');
  await inputs[0].type('11');
  await inputs[1].type('12');
  await inputs[2].type('2025');
  await page.click('.gate-submit');

  await page.waitForSelector('.opening-screen', { timeout: 4000 });
  console.log('Gate unlocked -> Opening rendered');

  // Check errors
  if (errors.length > 0) {
    console.error('Browser errors encountered:', errors);
    process.exitCode = 1;
  } else {
    console.log('ALL SMOKE TESTS PASSED - No browser errors.');
  }

  await browser.close();
  server.close();
});