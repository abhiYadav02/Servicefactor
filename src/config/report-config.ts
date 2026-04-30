import * as fs from 'fs';
import * as path from 'path';
import 'dotenv/config';

// ================== Allure Cleanup ================== //

/**
 * Deletes allure-results and allure-report so each run starts clean
 * and old results never bleed into new reports.
 */
export function cleanAllureDirectories(): void {
  const dirs = [
    path.join(process.cwd(), 'allure-results'),
    path.join(process.cwd(), 'allure-report'),
  ];

  for (const dir of dirs) {
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
      console.log(`[Allure] Deleted: ${dir}`);
    }
  }
}

// ================== Allure Environment ================== //

/**
 * Writes environment metadata to the Allure results directory.
 * This populates the "Environment" widget in the Allure report.
 * Call this once in your global setup (playwright.config.ts globalSetup).
 */
export function writeAllureEnvironment(): void {
  const resultsDir = path.join(process.cwd(), 'allure-results');

  if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir, { recursive: true });
  }

  const envData = [
    `ENV=${process.env.ENV ?? 'unknown'}`,
    `BASE_URL=${process.env.BASE_URL ?? 'unknown'}`,
    `BROWSER=${process.env.BROWSERS ?? 'unknown'}`,
    `HEADLESS=${process.env.HEADLESS ?? 'unknown'}`,
    `Execution_Time=${new Date().toISOString()}`,
    `OS=${process.platform}`,
    `NODE_VERSION=${process.version}`,
  ].join('\n');

  fs.writeFileSync(
    path.join(resultsDir, 'environment.properties'),
    envData
  );
}

// ================== HTML Report Environment ================== //

/**
 * Injects execution environment details into Playwright's HTML report.
 * Reads the latest report folder, finds index.html, and prepends
 * a styled info banner to the <body>.
 *
 * Call this in your global teardown after the report is generated.
 */
export function writeEnvironmentInfoToHtml(): void {
  const reportsRoot = path.join(process.cwd(), 'report');
  const logoSrc = path.join(process.cwd(), 'assets', 'sf-logo.png');

  if (!fs.existsSync(reportsRoot)) {
    console.warn('[ENV] Report root folder not found — skipping HTML injection.');
    return;
  }

  const latestReportFolder = fs
    .readdirSync(reportsRoot)
    .filter(f => f.startsWith('playwright-report-'))
    .map(f => path.join(reportsRoot, f))
    .filter(f => fs.statSync(f).isDirectory())
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];

  if (!latestReportFolder) {
    console.warn('[ENV] No report folder found — skipping HTML injection.');
    return;
  }

  const reportFile = path.join(latestReportFolder, 'index.html');

  if (!fs.existsSync(reportFile)) {
    console.warn('[ENV] index.html not found in latest report folder — skipping HTML injection.');
    return;
  }

  // Embed logo as base64 data URI so the HTML is fully self-contained —
  // the logo will render correctly even when the report is shared as a
  // single file (email, Slack, ZIP, etc.) without the assets/ folder.
  let logoDataUri = '';
  if (fs.existsSync(logoSrc)) {
    const ext = path.extname(logoSrc).toLowerCase();
    const mime = ext === '.svg' ? 'image/svg+xml' : ext === '.jpg' ? 'image/jpeg' : 'image/png';
    logoDataUri = `data:${mime};base64,${fs.readFileSync(logoSrc).toString('base64')}`;
  } else {
    console.warn('[ENV] Logo file not found at assets/sf-logo.png — banner will render without logo.');
  }

  let html = fs.readFileSync(reportFile, 'utf8');

  // Guard: if Playwright ever changes report structure, fail gracefully
  if (!html.includes('<body>')) {
    console.warn('[ENV] <body> tag not found in report HTML — skipping injection.');
    return;
  }

  // Helper: coloured pill badge for each metric
  const badge = (label: string, value: string, color: string) =>
    `<span style="display:inline-flex;align-items:center;gap:5px;background:${color}18;border:1px solid ${color}55;border-radius:20px;padding:3px 11px;font-size:12px;white-space:nowrap;">
       <b style="color:${color};">${label}</b>
       <span style="color:#1e293b;">${value}</span>
     </span>`;

  const logoPanel = logoDataUri
    ? `<div style="background:linear-gradient(160deg,#1a2234 0%,#2d3f5e 100%);padding:16px 22px;display:flex;align-items:center;justify-content:center;border-radius:10px 0 0 10px;min-width:140px;align-self:stretch;">
         <a href="https://servicefactor.com/" target="_blank">
           <img src="${logoDataUri}" alt="Service Factor Logo" style="height:46px;width:auto;display:block;"/>
         </a>
       </div>`
    : '';

  const executionInfo = `
<div style="display:flex;align-items:stretch;margin:12px;border-radius:10px;overflow:hidden;font-family:'Segoe UI',Arial,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,0.13);">
  ${logoPanel}
  <div style="flex:1;background:linear-gradient(135deg,#f8faff 0%,#eef2ff 100%);padding:14px 22px;border:1px solid #c7d2fe;${logoDataUri ? 'border-left:none;border-radius:0 10px 10px 0;' : 'border-radius:10px;'}">
    <div style="font-size:15px;font-weight:700;color:#1a2234;margin-bottom:10px;letter-spacing:0.2px;">
      &#128663; TMS Service Factor &mdash; Automation Execution Report
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">
      ${badge('ENV', process.env.ENV ?? 'N/A', '#4f46e5')}
      ${badge('BROWSER', process.env.BROWSERS ?? 'N/A', '#0891b2')}
      ${badge('HEADLESS', process.env.HEADLESS ?? 'N/A', '#059669')}
      ${badge('OS', process.platform, '#7c3aed')}
      ${badge('NODE', process.version, '#b45309')}
    </div>
    <div style="font-size:12px;color:#475569;border-top:1px solid #c7d2fe;padding-top:8px;display:flex;flex-wrap:wrap;gap:4px 20px;">
      <span><b style="color:#4f46e5;">Base URL:</b> ${process.env.BASE_URL ?? 'N/A'}</span>
      <span><b style="color:#4f46e5;">Executed On:</b> ${new Date().toLocaleString()}</span>
    </div>
  </div>
</div>`;

  html = html.replace('<body>', `<body>${executionInfo}`);
  fs.writeFileSync(reportFile, html);
}
