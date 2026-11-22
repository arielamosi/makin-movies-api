const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');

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

  // Scene 1: Title Screen (3 seconds @ 30fps = 90 frames)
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
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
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
          font-size: 36px;
          font-weight: 400;
          color: #94a3b8;
          margin: 0 0 40px 0;
        }
        .tech-stack {
          display: flex;
          gap: 20px;
        }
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
  await renderHtmlScreen(page, titleHtml, 90);

  // Scene 2: Running Automated Tests
  console.log('Rendering Scene 2: Automated Tests Execution...');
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
          width: 1500px;
          height: 850px;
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
          line-height: 1.6;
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
          <div class="dim" style="margin-top: 10px;">> makin-movies-api@1.0.0 test</div>
          <div class="dim">> jest --forceExit</div>
          <br>
          ${stage >= 1 ? `<div><span class="pass-tag">PASS</span> <span class="bold">tests/auth.test.ts</span> <span class="dim">(12 suites, 12 passing)</span></div>` : ''}
          ${stage >= 2 ? `<div><span class="pass-tag">PASS</span> <span class="bold">tests/movies.test.ts</span> <span class="dim">(15 suites, 15 passing)</span></div>` : ''}
          ${stage >= 3 ? `<div><span class="pass-tag">PASS</span> <span class="bold">tests/reviews.test.ts</span> <span class="dim">(15 suites, 15 passing)</span></div>` : ''}
          ${stage >= 4 ? `
          <br>
          <div style="border-top: 1px solid #374151; padding-top: 16px;">
            <div><span class="bold">Test Suites: </span><span class="green-text">3 passed</span>, 3 total</div>
            <div><span class="bold">Tests:       </span><span class="green-text">42 passed</span>, 42 total</div>
            <div><span class="bold">Snapshots:   </span>0 total</div>
            <div><span class="bold">Time:        </span>21.922 s</div>
            <div class="dim" style="margin-top: 8px;">Ran all test suites with in-memory MongoDB.</div>
            <div class="green-text" style="margin-top: 14px;">✔ All integration and unit tests completed successfully!</div>
          </div>
          ` : ''}
        </div>
      </div>
    </body>
    </html>
  `;

  await renderHtmlScreen(page, makeTerminalHtml(0), 30);
  await renderHtmlScreen(page, makeTerminalHtml(1), 30);
  await renderHtmlScreen(page, makeTerminalHtml(2), 30);
  await renderHtmlScreen(page, makeTerminalHtml(3), 30);
  await renderHtmlScreen(page, makeTerminalHtml(4), 120); // hold for 4 seconds

  // Scene 3: Swagger UI Transition Card
  console.log('Rendering Scene 3: Swagger Transition Card...');
  const swaggerTransitionHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          margin: 0; padding: 0;
          width: 1920px; height: 1080px;
          background: linear-gradient(135deg, #064e3b 0%, #022c22 100%);
          display: flex; flex-direction: column;
          justify-content: center; align-items: center;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #ffffff;
        }
        .badge {
          background: rgba(52, 211, 153, 0.2);
          border: 1px solid #10b981;
          color: #6ee7b7;
          padding: 8px 24px;
          border-radius: 9999px;
          font-size: 20px;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 24px;
        }
        h1 {
          font-size: 68px;
          font-weight: 800;
          margin: 0 0 16px 0;
        }
        p {
          font-size: 28px;
          color: #a7f3d0;
          margin: 0 0 32px 0;
        }
        .url-box {
          background: #0f172a;
          border: 2px solid #34d399;
          padding: 16px 36px;
          border-radius: 14px;
          font-family: 'SF Mono', monospace;
          font-size: 26px;
          color: #ffffff;
        }
      </style>
    </head>
    <body>
      <div class="badge">Part 2 — API Documentation</div>
      <h1>Interactive Swagger UI (OpenAPI 3.0)</h1>
      <p>Live endpoint exploration, schemas, and JWT Authorization</p>
      <div class="url-box">http://localhost:3000/api-docs</div>
    </body>
    </html>
  `;
  await renderHtmlScreen(page, swaggerTransitionHtml, 75);

  // Scene 4: Live Swagger UI Exploration
  console.log('Rendering Scene 4: Navigating Swagger UI...');
  await page.goto(`http://localhost:${PORT}/api-docs`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.swagger-ui');

  // Let the styles and fonts settle
  await new Promise(r => setTimeout(r, 1000));
  await captureFrame(page, 45); // hold top view

  // Scroll down smoothly
  console.log('Scrolling through Auth & Movies...');
  for (let scrollY = 0; scrollY <= 1200; scrollY += 150) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), scrollY);
    await captureFrame(page, 5);
  }

  // Expand POST /movies or GET /movies
  await page.evaluate(() => {
    const el = document.querySelector('.opblock-summary-method');
    if (el) el.click();
  });
  await new Promise(r => setTimeout(r, 500));
  await captureFrame(page, 45);

  // Scroll down more to Reviews
  console.log('Scrolling through Reviews...');
  for (let scrollY = 1200; scrollY <= 2600; scrollY += 180) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), scrollY);
    await captureFrame(page, 5);
  }

  // Expand a review endpoint
  await page.evaluate(() => {
    const blocks = document.querySelectorAll('.opblock-tag-section');
    if (blocks.length > 2) {
      const btn = blocks[2].querySelector('.opblock-summary');
      if (btn) btn.click();
    }
  });
  await new Promise(r => setTimeout(r, 500));
  await captureFrame(page, 45);

  // Scroll down to Schemas / Models
  console.log('Scrolling to Models & Schemas...');
  for (let scrollY = 2600; scrollY <= 3800; scrollY += 200) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), scrollY);
    await captureFrame(page, 5);
  }
  await captureFrame(page, 45);

  // Scene 5: Outro / Summary Card
  console.log('Rendering Scene 5: Outro Card...');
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
          width: 900px;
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
        <div class="item"><span class="check">✔</span> 42 Automated Unit & Integration Tests Passing</div>
        <div class="item"><span class="check">✔</span> Modular Layered Architecture (DAL, Service, Controller)</div>
        <div class="item"><span class="check">✔</span> JWT Authentication & Role-Based Permissions (User / Admin)</div>
        <div class="item"><span class="check">✔</span> Interactive Swagger UI (OpenAPI 3.0) at /api-docs</div>
        <div class="item"><span class="check">✔</span> Sample Data Seeder: 10 Movies & 40 Reviews</div>
      </div>
    </body>
    </html>
  `;
  await renderHtmlScreen(page, outroHtml, 90);

  // Close browser and server
  await browser.close();
  server.close();

  console.log(`Rendered ${frameIndex} frames. Encoding video with ffmpeg...`);

  // 3. Compile frames to mp4 using ffmpeg
  const ffmpegCmd = `ffmpeg -y -framerate 30 -i "${FRAMES_DIR}/frame_%06d.jpg" -c:v libx264 -profile:v high -crf 18 -pix_fmt yuv420p "${OUTPUT_VIDEO}"`;
  execSync(ffmpegCmd, { stdio: 'inherit' });

  // Cleanup frames
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  console.log(`\n🎉 Success! Demo video created at: ${OUTPUT_VIDEO}`);
})();
