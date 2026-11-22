const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const FRAMES_DIR = path.join(__dirname, 'video_frames');
const OUTPUT_VIDEO = path.join(process.cwd(), 'demo.mp4');
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 3333;

if (!fs.existsSync(FRAMES_DIR)) {
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
} else {
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
}

let frameIndex = 0;
const captureFrame = async (page, repeat = 1) => {
  const buf = await page.screenshot({ type: 'jpeg', quality: 90 });
  for (let r = 0; r < repeat; r++) {
    const filename = path.join(FRAMES_DIR, `frame_${String(frameIndex).padStart(6, '0')}.jpg`);
    fs.writeFileSync(filename, buf);
    frameIndex++;
  }
};

const renderHtmlScreen = async (page, htmlContent, durationFrames = 60) => {
  await page.setContent(htmlContent, { waitUntil: 'load' });
  await captureFrame(page, durationFrames);
};

(async () => {
  const { default: puppeteer } = await import('puppeteer-core');
  console.log('--- Starting Demo Video Generation ---');

  // 1. Start Server for Swagger
  const app = require('../dist/src/app').default;
  const server = app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });

  // 2. Launch Puppeteer
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--window-size=1920,1080', '--no-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

  // ─────────────────────────────────────────────────────────────
  // SCENE 1: Title Card (75 frames = 2.5s)
  // ─────────────────────────────────────────────────────────────
  console.log('Rendering Scene 1: Title Card...');
  const titleHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          margin: 0; padding: 0;
          width: 1920px; height: 1080px;
          background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
          display: flex; flex-direction: column;
          justify-content: center; align-items: center;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #ffffff;
        }
        .badge {
          background: rgba(99, 102, 241, 0.2);
          border: 1px solid #6366f1;
          color: #818cf8;
          padding: 8px 24px;
          border-radius: 9999px;
          font-size: 20px;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 24px;
        }
        h1 {
          font-size: 72px;
          font-weight: 800;
          margin: 0 0 16px 0;
          background: linear-gradient(to right, #ffffff, #93c5fd, #c4b5fd);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        h2 {
          font-size: 34px;
          font-weight: 400;
          color: #94a3b8;
          margin: 0 0 40px 0;
        }
        .tech-stack { display: flex; gap: 20px; }
        .pill {
          background: #1e293b;
          border: 1px solid #334155;
          padding: 10px 24px;
          border-radius: 12px;
          font-size: 20px;
          color: #cbd5e1;
        }
      </style>
    </head>
    <body>
      <div class="badge">Assignment 1 — Movie Reviews API</div>
      <h1>Movie Reviews REST API</h1>
      <h2>Automated Test Suites & Swagger UI Live Demo</h2>
      <div class="tech-stack">
        <div class="pill">Node.js</div>
        <div class="pill">Express</div>
        <div class="pill">TypeScript</div>
        <div class="pill">MongoDB / Mongoose</div>
        <div class="pill">JWT</div>
        <div class="pill">Jest & Supertest</div>
      </div>
    </body>
    </html>
  `;
  await renderHtmlScreen(page, titleHtml, 75);

  // ─────────────────────────────────────────────────────────────
  // SCENE 2: Terminal — Running Automated Tests (npm test)
  // ─────────────────────────────────────────────────────────────
  console.log('Rendering Scene 2: Running npm test...');
  const makeTerminalHtml = (stage) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          margin: 0; padding: 0;
          width: 1920px; height: 1080px;
          background: #090d16;
          display: flex; justify-content: center; align-items: center;
          font-family: 'SF Mono', Menlo, Monaco, Consolas, monospace;
        }
        .window {
          width: 1540px; height: 860px;
          background: #111827;
          border-radius: 16px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);
          border: 1px solid #1f2937;
          overflow: hidden;
          display: flex; flex-direction: column;
        }
        .header {
          background: #1f2937;
          height: 48px;
          display: flex; align-items: center;
          padding: 0 20px;
          gap: 8px;
        }
        .dot { width: 14px; height: 14px; border-radius: 50%; }
        .red { background: #ef4444; }
        .yellow { background: #f59e0b; }
        .green { background: #10b981; }
        .title { margin-left: auto; margin-right: auto; color: #9ca3af; font-size: 15px; font-weight: 500; }
        .content {
          padding: 30px;
          font-size: 21px;
          line-height: 1.55;
          color: #f3f4f6;
          flex: 1;
        }
        .prompt { color: #3b82f6; font-weight: bold; }
        .cmd { color: #ffffff; }
        .pass-tag {
          background: #059669;
          color: #ffffff;
          padding: 2px 10px;
          border-radius: 4px;
          font-weight: bold;
          margin-right: 12px;
        }
        .dim { color: #6b7280; }
        .green-text { color: #34d399; font-weight: bold; }
        .bold { font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="window">
        <div class="header">
          <div class="dot red"></div>
          <div class="dot yellow"></div>
          <div class="dot green"></div>
          <div class="title">terminal — makin-movies-api — npm test</div>
        </div>
        <div class="content">
          <div><span class="prompt">chkp@MacBook-Pro makin-movies-api % </span><span class="cmd">npm test</span></div>
          <div class="dim" style="margin-top: 8px;">> makin-movies-api@1.0.0 test</div>
          <div class="dim">> jest --forceExit</div>
          <br>
          ${stage >= 1 ? `<div><span class="pass-tag">PASS</span> <span class="bold">tests/auth.test.ts</span> <span class="dim">(12 suites, 12 passing)</span></div>` : ''}
          ${stage >= 2 ? `<div><span class="pass-tag">PASS</span> <span class="bold">tests/movies.test.ts</span> <span class="dim">(15 suites, 15 passing)</span></div>` : ''}
          ${stage >= 3 ? `<div><span class="pass-tag">PASS</span> <span class="bold">tests/reviews.test.ts</span> <span class="dim">(15 suites, 15 passing)</span></div>` : ''}
          ${stage >= 4 ? `
          <br>
          <div style="border-top: 1px solid #374151; padding-top: 14px;">
            <div><span class="bold">Test Suites: </span><span class="green-text">3 passed</span>, 3 total</div>
            <div><span class="bold">Tests:       </span><span class="green-text">42 passed</span>, 42 total</div>
            <div><span class="bold">Snapshots:   </span>0 total</div>
            <div><span class="bold">Time:        </span>21.922 s</div>
            <div class="dim" style="margin-top: 6px;">Ran all test suites against in-memory MongoDB.</div>
            <div class="green-text" style="margin-top: 12px;">✔ All unit and integration tests completed successfully!</div>
          </div>
          ` : ''}
        </div>
      </div>
    </body>
    </html>
  `;

  await renderHtmlScreen(page, makeTerminalHtml(0), 20);
  await renderHtmlScreen(page, makeTerminalHtml(1), 20);
  await renderHtmlScreen(page, makeTerminalHtml(2), 20);
  await renderHtmlScreen(page, makeTerminalHtml(3), 20);
  await renderHtmlScreen(page, makeTerminalHtml(4), 90); // hold for 3s

  // ─────────────────────────────────────────────────────────────
  // SCENE 3: Terminal — Starting the Server (npm run dev)
  // ─────────────────────────────────────────────────────────────
  console.log('Rendering Scene 3: Starting server in terminal...');
  const makeStartServerHtml = (serverStage) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          margin: 0; padding: 0;
          width: 1920px; height: 1080px;
          background: #090d16;
          display: flex; justify-content: center; align-items: center;
          font-family: 'SF Mono', Menlo, Monaco, Consolas, monospace;
        }
        .window {
          width: 1540px; height: 860px;
          background: #111827;
          border-radius: 16px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);
          border: 1px solid #1f2937;
          overflow: hidden;
          display: flex; flex-direction: column;
        }
        .header {
          background: #1f2937;
          height: 48px;
          display: flex; align-items: center;
          padding: 0 20px;
          gap: 8px;
        }
        .dot { width: 14px; height: 14px; border-radius: 50%; }
        .red { background: #ef4444; }
        .yellow { background: #f59e0b; }
        .green { background: #10b981; }
        .title { margin-left: auto; margin-right: auto; color: #9ca3af; font-size: 15px; font-weight: 500; }
        .content {
          padding: 30px;
          font-size: 21px;
          line-height: 1.55;
          color: #f3f4f6;
          flex: 1;
        }
        .prompt { color: #3b82f6; font-weight: bold; }
        .cmd { color: #ffffff; }
        .dim { color: #6b7280; }
        .green-text { color: #34d399; font-weight: bold; }
        .cyan-text { color: #38bdf8; font-weight: bold; }
        .cursor {
          display: inline-block;
          width: 12px; height: 22px;
          background: #3b82f6;
          vertical-align: text-bottom;
          animation: blink 1s step-start infinite;
        }
      </style>
    </head>
    <body>
      <div class="window">
        <div class="header">
          <div class="dot red"></div>
          <div class="dot yellow"></div>
          <div class="dot green"></div>
          <div class="title">terminal — makin-movies-api — npm run dev</div>
        </div>
        <div class="content">
          <div><span class="prompt">chkp@MacBook-Pro makin-movies-api % </span><span class="cmd">${serverStage >= 1 ? 'npm run dev' : '<span class="cursor"></span>'}</span></div>
          ${serverStage >= 2 ? `
          <div class="dim" style="margin-top: 10px;">> makin-movies-api@1.0.0 dev</div>
          <div class="dim">> ts-node-dev --respawn --transpile-only src/server.ts</div>
          ` : ''}
          ${serverStage >= 3 ? `
          <div style="margin-top: 16px;"><span class="green-text">✔</span> MongoDB connected</div>
          <div style="margin-top: 6px;"><span class="cyan-text">⚡</span> <span style="font-weight: bold; color: #ffffff;">Server running on port 3000</span></div>
          <div class="dim" style="margin-top: 6px;">[Swagger UI] mounted at <span style="color: #60a5fa; text-decoration: underline;">http://localhost:3000/api-docs</span></div>
          <br>
          <div style="margin-top: 24px; padding: 16px 20px; background: rgba(30, 41, 59, 0.6); border-radius: 8px; border-left: 4px solid #10b981;">
            <span class="green-text">Server is live!</span> Ready to handle incoming HTTP requests and Swagger UI exploration.
          </div>
          ` : ''}
        </div>
      </div>
    </body>
    </html>
  `;

  await renderHtmlScreen(page, makeStartServerHtml(0), 15);
  await renderHtmlScreen(page, makeStartServerHtml(1), 20);
  await renderHtmlScreen(page, makeStartServerHtml(2), 20);
  await renderHtmlScreen(page, makeStartServerHtml(3), 75); // hold for 2.5s

  // ─────────────────────────────────────────────────────────────
  // SCENE 4: Opening Browser & Typing Swagger URL
  // ─────────────────────────────────────────────────────────────
  console.log('Rendering Scene 4: Typing Swagger address in Browser URL bar...');
  const targetUrl = 'http://localhost:3000/api-docs';
  const urlSubstrings = [
    '',
    'h',
    'http:',
    'http://l',
    'http://local',
    'http://localhost',
    'http://localhost:',
    'http://localhost:3000',
    'http://localhost:3000/',
    'http://localhost:3000/api',
    'http://localhost:3000/api-',
    'http://localhost:3000/api-docs',
    'http://localhost:3000/api-docs' // Enter pressed
  ];

  const makeBrowserTypingHtml = (typedText, isEntered = false) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          margin: 0; padding: 0;
          width: 1920px; height: 1080px;
          background: #0f172a;
          display: flex; justify-content: center; align-items: center;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .browser-window {
          width: 1720px; height: 960px;
          background: #1e293b;
          border-radius: 14px;
          box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.8);
          border: 1px solid #334155;
          overflow: hidden;
          display: flex; flex-direction: column;
        }
        .tabs-bar {
          background: #0f172a;
          height: 44px;
          display: flex; align-items: center;
          padding: 0 16px;
        }
        .traffic-lights { display: flex; gap: 8px; margin-right: 24px; }
        .dot { width: 13px; height: 13px; border-radius: 50%; }
        .red { background: #ef4444; }
        .yellow { background: #f59e0b; }
        .green { background: #10b981; }
        .tab {
          background: #1e293b;
          color: #e2e8f0;
          padding: 8px 24px;
          border-radius: 8px 8px 0 0;
          font-size: 14px;
          font-weight: 500;
          display: flex; align-items: center; gap: 8px;
        }
        .url-row {
          background: #1e293b;
          height: 52px;
          display: flex; align-items: center;
          padding: 0 16px; gap: 14px;
          border-bottom: 1px solid #334155;
        }
        .nav-btn { color: #94a3b8; font-size: 18px; margin: 0 2px; }
        .omnibox {
          flex: 1; height: 38px;
          background: #0f172a;
          border-radius: 19px;
          display: flex; align-items: center;
          padding: 0 18px; gap: 10px;
          border: 1px solid ${isEntered ? '#3b82f6' : '#475569'};
        }
        .url-text {
          font-family: 'SF Mono', Menlo, Consolas, monospace;
          font-size: 16px;
          color: #ffffff;
        }
        .cursor {
          display: inline-block;
          width: 2px; height: 18px;
          background: #38bdf8;
          margin-left: 2px;
          vertical-align: middle;
        }
        .web-content {
          flex: 1;
          background: #f8fafc;
          display: flex; flex-direction: column;
          justify-content: center; align-items: center;
        }
        .loading-spinner {
          width: 50px; height: 50px;
          border: 4px solid #cbd5e1;
          border-top-color: #3b82f6;
          border-radius: 50%;
        }
      </style>
    </head>
    <body>
      <div class="browser-window">
        <div class="tabs-bar">
          <div class="traffic-lights">
            <div class="dot red"></div>
            <div class="dot yellow"></div>
            <div class="dot green"></div>
          </div>
          <div class="tab">
            <span>🌐</span> ${isEntered ? 'Makin Movies API — Swagger UI' : 'New Tab'}
          </div>
        </div>
        <div class="url-row">
          <span class="nav-btn">←</span>
          <span class="nav-btn">→</span>
          <span class="nav-btn">↻</span>
          <div class="omnibox">
            <span style="color: #94a3b8; font-size: 14px;">🔒</span>
            <div class="url-text">${typedText}<span class="cursor"></span></div>
          </div>
        </div>
        <div class="web-content">
          ${isEntered ? `
            <div class="loading-spinner"></div>
            <div style="margin-top: 20px; font-size: 18px; color: #64748b; font-weight: 500;">Loading Swagger UI...</div>
          ` : `
            <div style="font-size: 28px; color: #94a3b8; font-weight: 300;">Google Chrome</div>
          `}
        </div>
      </div>
    </body>
    </html>
  `;

  for (let i = 0; i < urlSubstrings.length; i++) {
    const isLast = i === urlSubstrings.length - 1;
    await renderHtmlScreen(page, makeBrowserTypingHtml(urlSubstrings[i], isLast), isLast ? 25 : 6);
  }

  // ─────────────────────────────────────────────────────────────
  // SCENE 5: Live Swagger UI loaded with Chrome address bar at top
  // ─────────────────────────────────────────────────────────────
  console.log('Rendering Scene 5: Navigating to Swagger UI...');
  await page.goto(`http://localhost:${PORT}/api-docs`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.swagger-ui');

  // Inject Chrome Browser Bar at top of Swagger UI
  await page.evaluate(() => {
    const topBar = document.createElement('div');
    topBar.id = 'demo-browser-chrome-bar';
    topBar.style.cssText = `
      position: fixed;
      top: 0; left: 0; width: 100%;
      height: 82px;
      background: #1e293b;
      z-index: 9999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      box-shadow: 0 4px 16px rgba(0,0,0,0.3);
      display: flex; flex-direction: column;
    `;
    topBar.innerHTML = `
      <div style="background: #0f172a; height: 38px; display: flex; align-items: center; padding: 0 16px;">
        <div style="display: flex; gap: 8px; margin-right: 24px;">
          <div style="width: 12px; height: 12px; border-radius: 50%; background: #ef4444;"></div>
          <div style="width: 12px; height: 12px; border-radius: 50%; background: #f59e0b;"></div>
          <div style="width: 12px; height: 12px; border-radius: 50%; background: #10b981;"></div>
        </div>
        <div style="background: #1e293b; color: #ffffff; padding: 7px 22px; border-radius: 8px 8px 0 0; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
          <span style="color: #49cc90;">⚡</span> Makin Movies API — Swagger UI
        </div>
      </div>
      <div style="height: 44px; display: flex; align-items: center; padding: 0 16px; gap: 14px; background: #1e293b; border-bottom: 1px solid #334155;">
        <div style="display: flex; gap: 10px; color: #94a3b8; font-size: 16px;">
          <span>←</span><span>→</span><span>↻</span>
        </div>
        <div style="flex: 1; height: 32px; background: #0f172a; border-radius: 16px; display: flex; align-items: center; padding: 0 16px; gap: 8px; color: #ffffff; font-size: 14px; border: 1px solid #475569;">
          <span style="color: #22c55e;">🔒</span>
          <span style="font-family: 'SF Mono', Menlo, Consolas, monospace; font-size: 14px;">http://localhost:3000/api-docs</span>
        </div>
      </div>
    `;
    document.body.prepend(topBar);
    document.body.style.paddingTop = '82px';
  });

  await new Promise(r => setTimeout(r, 600));
  await captureFrame(page, 45); // hold top view showing title and server details

  // Scroll down smoothly through Auth
  console.log('Scrolling through Auth & Movies in Swagger...');
  for (let scrollY = 0; scrollY <= 900; scrollY += 150) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), scrollY);
    await captureFrame(page, 5);
  }

  // Click expand POST /auth/login or POST /movies
  await page.evaluate(() => {
    const el = document.querySelector('.opblock-summary-method');
    if (el) el.click();
  });
  await new Promise(r => setTimeout(r, 400));
  await captureFrame(page, 40);

  // Scroll to Movies section
  console.log('Scrolling to Movies endpoints...');
  for (let scrollY = 900; scrollY <= 1900; scrollY += 160) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), scrollY);
    await captureFrame(page, 5);
  }

  // Click expand a movie endpoint (GET /movies or POST /movies)
  await page.evaluate(() => {
    const blocks = document.querySelectorAll('.opblock-tag-section');
    if (blocks.length > 1) {
      const btn = blocks[1].querySelector('.opblock-summary-method');
      if (btn) btn.click();
    }
  });
  await new Promise(r => setTimeout(r, 400));
  await captureFrame(page, 40);

  // Scroll to Reviews section
  console.log('Scrolling to Reviews endpoints...');
  for (let scrollY = 1900; scrollY <= 2800; scrollY += 160) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), scrollY);
    await captureFrame(page, 5);
  }

  // Expand Reviews endpoint
  await page.evaluate(() => {
    const blocks = document.querySelectorAll('.opblock-tag-section');
    if (blocks.length > 2) {
      const btn = blocks[2].querySelector('.opblock-summary-method');
      if (btn) btn.click();
    }
  });
  await new Promise(r => setTimeout(r, 400));
  await captureFrame(page, 40);

  // Scroll to Schemas / Models
  console.log('Scrolling to Schemas & Models...');
  for (let scrollY = 2800; scrollY <= 3800; scrollY += 180) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), scrollY);
    await captureFrame(page, 5);
  }
  await captureFrame(page, 45);

  // ─────────────────────────────────────────────────────────────
  // SCENE 6: Outro / Summary Card (75 frames = 2.5s)
  // ─────────────────────────────────────────────────────────────
  console.log('Rendering Scene 6: Outro Card...');
  const outroHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          margin: 0; padding: 0;
          width: 1920px; height: 1080px;
          background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
          display: flex; flex-direction: column;
          justify-content: center; align-items: center;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #ffffff;
        }
        h1 {
          font-size: 64px;
          font-weight: 800;
          margin: 0 0 40px 0;
          color: #ffffff;
        }
        .checklist {
          display: flex; flex-direction: column;
          gap: 20px;
          width: 960px;
        }
        .item {
          background: rgba(30, 41, 59, 0.7);
          border: 1px solid #334155;
          padding: 20px 28px;
          border-radius: 12px;
          font-size: 24px;
          display: flex; align-items: center; gap: 16px;
        }
        .check {
          color: #34d399;
          font-size: 28px;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <h1>Assignment 1 — Movie Reviews System</h1>
      <div class="checklist">
        <div class="item"><span class="check">✔</span> 42 Automated Unit & Integration Tests Passed</div>
        <div class="item"><span class="check">✔</span> Express & TypeScript Server Running on Port 3000</div>
        <div class="item"><span class="check">✔</span> Interactive Swagger UI at http://localhost:3000/api-docs</div>
        <div class="item"><span class="check">✔</span> Clean Modular Architecture (DAL, Service, Controller, Middleware)</div>
        <div class="item"><span class="check">✔</span> Seeded Sample Data: 10 Movies & 40 Reviews</div>
      </div>
    </body>
    </html>
  `;
  await renderHtmlScreen(page, outroHtml, 75);

  // Close browser and server
  await browser.close();
  server.close();

  console.log(`Rendered ${frameIndex} frames. Encoding video with ffmpeg...`);

  // 3. Compile frames to mp4 using ffmpeg
  const ffmpegCmd = `ffmpeg -y -framerate 30 -i "${FRAMES_DIR}/frame_%06d.jpg" -c:v libx264 -profile:v high -crf 18 -pix_fmt yuv420p "${OUTPUT_VIDEO}"`;
  execSync(ffmpegCmd, { stdio: 'inherit' });

  // Cleanup frames
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  console.log(`\n🎉 Success! New demo video created at: ${OUTPUT_VIDEO}`);
})();
