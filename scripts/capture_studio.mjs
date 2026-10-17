import http from 'http';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9333;

function cdpSend(ws, id, method, params = {}) {
  return new Promise((resolve, reject) => {
    const handler = (event) => {
      const data = JSON.parse(event.data);
      if (data.id === id) {
        ws.removeEventListener('message', handler);
        if (data.error) reject(new Error(JSON.stringify(data.error)));
        else resolve(data.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function run() {
  const outputDir = path.resolve('public', 'review_shots');
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,1000'
  ]);

  await new Promise(r => setTimeout(r, 2500));

  try {
    const pages = await new Promise((resolve, reject) => {
      http.get(`http://127.0.0.1:${PORT}/json`, res => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => resolve(JSON.parse(body)));
      }).on('error', reject);
    });

    const targetPage = pages.find(p => p.type === 'page');
    if (!targetPage) throw new Error('No page found');

    const ws = new WebSocket(targetPage.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve);
      ws.addEventListener('error', reject);
    });

    let msgId = 1;
    const send = (method, params) => cdpSend(ws, msgId++, method, params);

    // Collect console logs
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Console.messageAdded' || msg.method === 'Runtime.consoleAPICalled') {
        const text = msg.params?.message?.text || msg.params?.args?.map(a => a.value).join(' ');
        if (text) console.log('[BROWSER CONSOLE]', text);
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        console.error('[BROWSER EXCEPTION]', msg.params?.exceptionDetails?.text, msg.params?.exceptionDetails?.exception?.description);
      }
    });

    await send('Runtime.enable');
    await send('Page.enable');
    await send('DOM.enable');

    console.log('Navigating to http://localhost:3000...');
    await send('Page.navigate', { url: 'http://localhost:3000' });

    // Wait for load
    await new Promise(r => setTimeout(r, 3500));

    // Evaluate title and test page state
    const evalRes = await send('Runtime.evaluate', {
      expression: 'document.title + " | " + document.body.innerText.slice(0, 150)'
    });
    console.log('Page loaded:', evalRes.result?.value);

    // Scroll down gradually to trigger any intersection observers
    await send('Runtime.evaluate', {
      expression: `(async () => {
        const totalHeight = document.body.scrollHeight;
        const step = 600;
        for (let y = 0; y <= totalHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise(r => setTimeout(r, 80));
        }
        window.scrollTo(0, 0);
      })()`,
      awaitPromise: true
    });

    await new Promise(r => setTimeout(r, 1000));

    // Capture sections
    const sections = ['hero', 'about', 'experience', 'projects', 'services', 'configurator', 'process', 'skills', 'contact'];
    
    for (const sec of sections) {
      const scrollRes = await send('Runtime.evaluate', {
        expression: `(() => {
          const el = document.getElementById("${sec}") || document.querySelector("section");
          if (el) {
            el.scrollIntoView({ behavior: "instant", block: "start" });
            return el.getBoundingClientRect().height;
          }
          return 0;
        })()`
      });
      await new Promise(r => setTimeout(r, 600));

      const screenshot = await send('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(screenshot.data, 'base64');
      fs.writeFileSync(path.join(outputDir, `${sec}.png`), buffer);
      console.log(`Captured ${sec}.png (height: ${scrollRes.result?.value}px)`);
    }

    // Capture full desktop
    await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' });
    const fullShot = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true
    });
    fs.writeFileSync(path.join(outputDir, 'full_desktop.png'), Buffer.from(fullShot.data, 'base64'));
    console.log('Captured full_desktop.png');

    // Emulate Mobile iPhone 14 (390x844)
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 800));

    await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' });
    const mobileHero = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outputDir, 'mobile_hero.png'), Buffer.from(mobileHero.data, 'base64'));
    console.log('Captured mobile_hero.png');

    const mobileFull = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true
    });
    fs.writeFileSync(path.join(outputDir, 'mobile_full.png'), Buffer.from(mobileFull.data, 'base64'));
    console.log('Captured mobile_full.png');

    ws.close();
  } catch (err) {
    console.error('CDP run failed:', err);
  } finally {
    chrome.kill();
  }
}

run();
