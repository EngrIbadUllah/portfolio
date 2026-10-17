const http = require('http');
const { spawn } = require('child_process');

async function main() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9333;
  
  const chromeProc = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--disable-gpu',
    '--no-sandbox',
    'http://localhost:3000'
  ]);

  // wait for chrome to start
  await new Promise(r => setTimeout(r, 2000));

  try {
    const list = await new Promise((resolve, reject) => {
      http.get(`http://127.0.0.1:${port}/json`, res => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => resolve(JSON.parse(body)));
      }).on('error', reject);
    });

    console.log('Target pages:', list.map(p => ({ title: p.title, url: p.url })));

    const page = list.find(p => p.url.includes('localhost:3000') || p.type === 'page');
    if (!page || !page.webSocketDebuggerUrl) {
      console.log('No page found');
      chromeProc.kill();
      return;
    }

    // Connect WebSocket
    const WebSocket = require('stream'); // wait, standard node doesn't have native WebSocket unless v22
    console.log('Page debugger url:', page.webSocketDebuggerUrl);

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    chromeProc.kill();
  }
}

main();
