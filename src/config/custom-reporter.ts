import {
  Reporter,
  TestCase,
  TestResult,
  FullConfig,
  Suite,
  FullResult,
} from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

interface ReporterOptions {
  outputDir?: string;
  reportTitle?: string;
  subtitle?: string;
  author?: string;
}

interface StepRecord {
  title: string;
  duration: number;
  passed: boolean;
}

interface TestRecord {
  index: number;
  title: string;
  suite: string;
  project: string;
  file: string;
  status: 'passed' | 'failed' | 'skipped' | 'timedOut' | 'interrupted';
  duration: number;
  startTime: string;
  endTime: string;
  retries: number;
  error?: string;
  tags: string[];
  priority: string;
  author: string;
  steps: StepRecord[];
  screenshotFiles: string[];
  videoFile?: string;
  traceFile?: string;
}

const ANSI = {
  reset: '\x1b[0m', bold: '\x1b[1m',
  red: '\x1b[31m',  green: '\x1b[32m',
  yellow: '\x1b[33m', cyan: '\x1b[36m', gray: '\x1b[90m',
};

class CustomReporter implements Reporter {
  private outputDir: string;
  private reportTitle: string;
  private subtitle: string;
  private defaultAuthor: string;
  private tests: TestRecord[] = [];
  private rawAttachments: Array<{
    screenshotPaths: string[];
    videoPath?: string;
    tracePath?: string;
  }> = [];
  private startTime = 0;
  private totalTests = 0;
  private workers = 1;
  private runId: string;
  private mediaIndex = 0;

  constructor(private readonly options: ReporterOptions = {}) {
    this.outputDir = '';
    this.reportTitle = '';
    this.subtitle = options.subtitle ?? 'TMS Service Factor — Playwright Framework';
    this.defaultAuthor = options.author ?? 'QA-Team';
    this.runId = Date.now().toString();
  }

  onBegin(config: FullConfig, suite: Suite): void {
    this.startTime = Date.now();
    this.totalTests = suite.allTests().length;
    this.workers = config.workers;
    this.runId = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 15);

    this.reportTitle =
      this.options.reportTitle ??
      this.deriveSuiteTitle(suite) ??
      'TMS Service Factor — Automation Report';

    const timestamp = new Date()
      .toISOString().replace(/[:.]/g, '-').replace('T', '_').split('Z')[0];
    this.outputDir = this.options.outputDir ?? `report/custom-report/run-${timestamp}`;

    console.log(`\n${ANSI.bold}${ANSI.green}╔══════════════════════════════════════════════════╗${ANSI.reset}`);
    console.log(`${ANSI.bold}${ANSI.green}║  ${this.reportTitle.substring(0, 48).padEnd(48)}║${ANSI.reset}`);
    console.log(`${ANSI.bold}${ANSI.green}╚══════════════════════════════════════════════════╝${ANSI.reset}`);
    console.log(`${ANSI.gray}Total tests: ${this.totalTests}${ANSI.reset}\n`);
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const titleTags = (test.title.match(/@[\w-]+/g) ?? []) as string[];
    const rawTags = [...new Set([...(test.tags ?? []), ...titleTags])];
    const priorityTag = rawTags.find(t => /^@[Pp][012]$|^@[Ss]moke$/i.test(t));
    const priority = priorityTag ? priorityTag.slice(1) : '—';
    const tags = rawTags.filter(t => t !== priorityTag);

    // Extract author from tag @author-Name or fall back to default
    const authorTag = rawTags.find(t => /^@author-/i.test(t));
    const author = authorTag ? authorTag.replace(/^@author-/i, '') : this.defaultAuthor;

    const steps = this.extractSteps(result.steps ?? []);

    // Collect raw attachment paths — actual file copying is deferred to onEnd
    // so that video files (which are finalized after the browser context closes)
    // are guaranteed to exist on disk before we try to copy them.
    const rawScreenshots: string[] = [];
    let rawVideo: string | undefined;
    let rawTrace: string | undefined;
    for (const att of result.attachments ?? []) {
      if (!att.path) continue;
      if (att.name === 'screenshot') rawScreenshots.push(att.path);
      else if (att.name === 'video') rawVideo = att.path;
      else if (att.name === 'trace') rawTrace = att.path;
    }
    this.rawAttachments.push({ screenshotPaths: rawScreenshots, videoPath: rawVideo, tracePath: rawTrace });

    const startDate = result.startTime instanceof Date
      ? result.startTime
      : new Date(result.startTime as unknown as string);
    const endDate = new Date(startDate.getTime() + result.duration);

    const titlePath = test.titlePath();
    // titlePath: [root, file, describe?, test]
    const suite = titlePath.length >= 3
      ? titlePath[titlePath.length - 2]
      : (test.parent?.project()?.name ?? 'suite');
    const project = test.parent?.project()?.name ?? 'chromium';

    const record: TestRecord = {
      index: this.tests.length + 1,
      title: test.title,
      suite,
      project,
      file: `${test.location.file.split(/[\\/]/).slice(-2).join('/')}:${test.location.line}`,
      status: result.status,
      duration: result.duration,
      startTime: this.fmtDate(startDate),
      endTime: this.fmtDate(endDate),
      retries: result.retry,
      error: result.error?.message,
      tags,
      priority,
      author,
      steps,
      screenshotFiles: [],   // populated in onEnd after video files are finalized
      videoFile: undefined,
      traceFile: undefined,
    };
    this.tests.push(record);

    const icon = result.status === 'passed'
      ? `${ANSI.green}✓${ANSI.reset}`
      : result.status === 'failed' || result.status === 'timedOut'
      ? `${ANSI.red}✗${ANSI.reset}`
      : `${ANSI.yellow}○${ANSI.reset}`;
    console.log(`  ${icon} ${test.title} ${ANSI.gray}(${(result.duration / 1000).toFixed(1)}s)${ANSI.reset}`);
    if (result.error) {
      console.log(`    ${ANSI.red}${result.error.message?.split('\n')[0]}${ANSI.reset}`);
    }
  }

  async onEnd(result: FullResult): Promise<void> {
    const duration = Date.now() - this.startTime;
    const passed  = this.tests.filter(t => t.status === 'passed').length;
    const failed  = this.tests.filter(t => t.status === 'failed' || t.status === 'timedOut').length;
    const skipped = this.tests.filter(t => t.status === 'skipped').length;
    const passRate = this.tests.length
      ? ((passed / this.tests.length) * 100).toFixed(1)
      : '0';

    this.printSummary(duration, passed, failed, skipped, passRate, result.status);
    fs.mkdirSync(this.outputDir, { recursive: true });
    this.resolveAllMediaFiles(); // copy screenshots/videos/traces now that all files are finalized
    this.writeJsonSummary(duration, passed, failed, skipped, passRate);
    this.writeHtmlReport(duration, passed, failed, skipped, passRate);
    console.log(`\n${ANSI.green}📊 Custom report: ${path.resolve(this.outputDir, 'index.html')}${ANSI.reset}\n`);
  }

  // ── Helpers ──────────────────────────────────────────────────────────────

  private deriveSuiteTitle(root: Suite): string | null {
    // Suite tree: root → projects → files → describe blocks
    const titles: string[] = [];
    for (const projectSuite of root.suites) {
      for (const fileSuite of projectSuite.suites) {
        for (const s of fileSuite.suites) {
          if (s.title && !titles.includes(s.title)) titles.push(s.title);
        }
        // File has no describe block — use the file name itself
        if (!fileSuite.suites.length && fileSuite.title && !titles.includes(fileSuite.title)) {
          titles.push(fileSuite.title);
        }
      }
    }
    if (!titles.length) return null;
    const env = process.env.ENV ? `[${process.env.ENV.toUpperCase()}] ` : '';
    // Single suite: show its name. Multiple: show a clean generic title.
    return titles.length === 1
      ? `${env}${titles[0]}`
      : `${env}TMS Service Factor — Automation Report`;
  }

  private extractSteps(steps: any[]): StepRecord[] {
    const out: StepRecord[] = [];
    for (const s of steps) {
      if (s.category === 'test.step' || s.category === 'pw:api') {
        out.push({ title: s.title, duration: s.duration ?? 0, passed: !s.error });
      }
      if (s.steps?.length) out.push(...this.extractSteps(s.steps));
    }
    return out;
  }

  private resolveAllMediaFiles(): void {
    for (let i = 0; i < this.tests.length; i++) {
      const t = this.tests[i];
      const raw = this.rawAttachments[i];
      if (!raw) continue;

      for (const src of raw.screenshotPaths) {
        try {
          const destDir = path.join(this.outputDir, 'screenshots');
          fs.mkdirSync(destDir, { recursive: true });
          const dest = `screenshot-${++this.mediaIndex}${path.extname(src) || '.png'}`;
          fs.copyFileSync(src, path.join(destDir, dest));
          t.screenshotFiles.push(`screenshots/${dest}`);
        } catch (_) { /* file not available */ }
      }

      if (raw.videoPath) {
        try {
          const destDir = path.join(this.outputDir, 'videos');
          fs.mkdirSync(destDir, { recursive: true });
          const dest = `video-${++this.mediaIndex}${path.extname(raw.videoPath) || '.webm'}`;
          fs.copyFileSync(raw.videoPath, path.join(destDir, dest));
          t.videoFile = `videos/${dest}`;
        } catch (_) { /* file not available */ }
      }

      if (raw.tracePath) {
        try {
          const destDir = path.join(this.outputDir, 'traces');
          fs.mkdirSync(destDir, { recursive: true });
          const dest = `trace-${++this.mediaIndex}${path.extname(raw.tracePath) || '.zip'}`;
          fs.copyFileSync(raw.tracePath, path.join(destDir, dest));
          t.traceFile = `traces/${dest}`;
        } catch (_) { /* file not available */ }
      }
    }
  }

  private printSummary(
    duration: number, passed: number, failed: number,
    skipped: number, passRate: string, status: string
  ): void {
    const c = status === 'passed' ? ANSI.green : ANSI.red;
    console.log(`\n${ANSI.bold}${ANSI.green}══════════ Test Run Summary ══════════${ANSI.reset}`);
    console.log(`  Total:     ${this.tests.length}`);
    console.log(`  ${ANSI.green}Passed:    ${passed}${ANSI.reset}`);
    console.log(`  ${ANSI.red}Failed:    ${failed}${ANSI.reset}`);
    console.log(`  ${ANSI.yellow}Skipped:   ${skipped}${ANSI.reset}`);
    console.log(`  Pass rate: ${passRate}%`);
    console.log(`  Duration:  ${(duration / 1000).toFixed(2)}s`);
    console.log(`  Result:    ${c}${status.toUpperCase()}${ANSI.reset}`);
    console.log(`${ANSI.bold}${ANSI.green}══════════════════════════════════════${ANSI.reset}`);
  }

  private writeJsonSummary(
    duration: number, passed: number, failed: number,
    skipped: number, passRate: string
  ): void {
    fs.writeFileSync(
      path.join(this.outputDir, 'summary.json'),
      JSON.stringify({
        title: this.reportTitle,
        generatedAt: new Date().toISOString(),
        environment: process.env.ENV ?? 'unknown',
        browser: process.env.BROWSERS ?? 'unknown',
        durationMs: duration,
        totals: { total: this.tests.length, passed, failed, skipped, passRate: `${passRate}%` },
        tests: this.tests,
      }, null, 2)
    );
  }

  private fmtDate(d: Date): string {
    return d.toLocaleString('en-US', {
      month: 'short', day: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    });
  }

  private logoDataUri(): string {
    for (const p of [
      path.join(process.cwd(), 'assets', 'sf-logo.png'),
      path.join(process.cwd(), 'assets', 'logo.PNG'),
    ]) {
      if (fs.existsSync(p)) {
        const ext = path.extname(p).toLowerCase();
        const mime = ext === '.svg' ? 'image/svg+xml' : ext === '.jpg' ? 'image/jpeg' : 'image/png';
        return `data:${mime};base64,${fs.readFileSync(p).toString('base64')}`;
      }
    }
    return '';
  }

  private e(t: string): string {
    return (t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  private ea(t: string): string {
    return (t ?? '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
  }

  private writeHtmlReport(
    duration: number, passed: number, failed: number,
    skipped: number, passRate: string
  ): void {
    const logo = this.logoDataUri();
    const total = this.tests.length || 1;
    const passedPct  = ((passed  / total) * 100).toFixed(1);
    const failedPct  = ((failed  / total) * 100).toFixed(1);
    const skippedPct = ((skipped / total) * 100).toFixed(1);

    const allPriorities = [...new Set(this.tests.map(t => t.priority).filter(p => p !== '—'))];

    const rows = this.tests.map((t, i) => {
      const sc = t.status;
      const statusBadge = `<span class="status-badge s-${sc}">${sc === 'timedOut' ? 'TIMEOUT' : sc.toUpperCase()}</span>`;

      const ssBtn = t.screenshotFiles.length
        ? `<button class="action-btn ss-btn" onclick="openScreenshot(${i}, event)" title="View screenshots">📷 View</button>`
        : `<span class="no-action">—</span>`;

      const vidBtn = t.videoFile
        ? `<button class="action-btn vid-btn" onclick="openVideo('${this.ea(t.videoFile)}','${this.ea(t.title)}',event)" title="Play video">▶ Play</button>`
        : `<span class="no-action">—</span>`;

      const traceBtn = t.traceFile
        ? `<a class="action-btn trace-btn" href="${this.e(t.traceFile)}" download title="Download trace">🔍 View</a>`
        : `<span class="no-action">—</span>`;

      const retryChip = t.retries > 0
        ? `<span class="retry-chip">↺${t.retries}</span>` : '';

      const stepsHtml = t.steps.length
        ? t.steps.map((s) =>
            `<div class="step-row ${s.passed ? 'step-pass' : 'step-fail'}">
               <span class="step-icon">${s.passed ? '✓' : '✖'}</span>
               <span class="step-title">${this.e(s.title)}</span>
               <span class="step-dur">${(s.duration / 1000).toFixed(1)}s</span>
             </div>`).join('')
        : '<div class="no-steps">No test steps recorded</div>';

      const ssThumbsHtml = t.screenshotFiles.length
        ? `<div class="ss-thumbs">${t.screenshotFiles.map((f, fi) =>
            `<div class="ss-thumb" onclick="lightbox('${this.ea(f)}')">
               <img src="${this.e(f)}" alt="screenshot ${fi + 1}" loading="lazy"/>
               <span class="ss-label">screenshot</span>
             </div>`).join('')}</div>`
        : '<div class="no-steps">No screenshots</div>';

      const videoHtml = t.videoFile
        ? `<div class="detail-video">
             <video src="${this.e(t.videoFile)}" controls style="max-width:100%;border-radius:6px;"></video>
           </div>`
        : '<div class="no-steps">No video recorded</div>';

      const traceHtml = t.traceFile
        ? `<a class="action-btn trace-btn" href="${this.e(t.traceFile)}" download style="display:inline-flex">🔍 Download Trace</a>
           <p style="margin-top:8px;font-size:12px;color:#64748b;">Open with: <code>npx playwright show-trace &lt;file&gt;</code></p>`
        : '<div class="no-steps">No trace recorded</div>';

      const errorHtml = t.error
        ? `<div class="error-detail"><span class="err-icon">✖</span><pre>${this.e(t.error)}</pre></div>`
        : '';

      const tagsHtml = t.tags.map(tag =>
        `<span class="tag-chip">${this.e(tag.replace('@', ''))}</span>`).join('');

      return `
        <tr class="test-row status-row-${sc}" data-status="${sc}" data-priority="${this.e(t.priority.toLowerCase())}" onclick="toggleDetail(${i})">
          <td class="td-no">${t.index}</td>
          <td class="td-suite">${this.e(t.suite)}</td>
          <td class="td-name"><span class="test-title-text">${this.e(t.title)}</span>${retryChip}</td>
          <td class="td-author">${this.e(t.author)}</td>
          <td class="td-priority"><span class="priority-chip p-${t.priority.toLowerCase()}">${this.e(t.priority)}</span></td>
          <td class="td-tags">${tagsHtml || '<span class="no-action">—</span>'}</td>
          <td class="td-file"><code>${this.e(t.file)}</code></td>
          <td class="td-time">${this.e(t.startTime)}</td>
          <td class="td-time">${this.e(t.endTime)}</td>
          <td class="td-dur">${(t.duration / 1000).toFixed(1)}s</td>
          <td class="td-status">${statusBadge}</td>
          <td class="td-action">${ssBtn}</td>
          <td class="td-action">${vidBtn}</td>
          <td class="td-action">${traceBtn}</td>
        </tr>
        <tr class="detail-row" id="detail-${i}" style="display:none">
          <td colspan="14">
            <div class="detail-panel">
              <div class="detail-cols">
                <div class="detail-section">
                  <div class="detail-section-title">▶ Test Steps</div>
                  ${stepsHtml}
                </div>
                <div class="detail-section">
                  <div class="detail-section-title">📷 Screenshots</div>
                  ${ssThumbsHtml}
                </div>
                <div class="detail-section">
                  <div class="detail-section-title">🎬 Video</div>
                  ${videoHtml}
                </div>
                <div class="detail-section">
                  <div class="detail-section-title">🔍 Trace</div>
                  ${traceHtml}
                </div>
              </div>
              ${errorHtml}
            </div>
          </td>
        </tr>`;
    }).join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>${this.e(this.reportTitle)}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f0f4f8;
      color: #1e293b;
      min-height: 100vh;
    }

    /* ══ HEADER ══ */
    .header {
      background: linear-gradient(135deg, #0a6b35 0%, #1a9b4e 40%, #22c55e 100%);
      padding: 22px 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 6px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.25);
    }
    .header-inner { display: flex; align-items: center; gap: 18px; }
    .header-logo { height: 52px; width: auto; }
    .header-title { font-size: 28px; font-weight: 800; color: #fff; letter-spacing: 0.3px; }
    .header-subtitle { font-size: 14px; color: rgba(255,255,255,0.82); font-weight: 400; }

    /* ══ STATS ══ */
    .stats-section { background: #fff; border-bottom: 1px solid #e2e8f0; padding: 24px 32px; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 16px;
      max-width: 1400px;
      margin: 0 auto;
    }
    .stat-card {
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 18px 20px;
      text-align: center;
      background: #fff;
      position: relative;
      overflow: hidden;
      transition: box-shadow .15s, transform .15s;
    }
    .stat-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); transform: translateY(-2px); }
    .stat-card::after {
      content: '';
      position: absolute;
      bottom: 0; left: 0; right: 0;
      height: 3px;
    }
    .stat-card.total::after  { background: #6366f1; }
    .stat-card.passed::after { background: #22c55e; }
    .stat-card.failed::after { background: #ef4444; }
    .stat-card.skipped::after{ background: #f59e0b; }
    .stat-card.rate::after   { background: #3b82f6; }
    .stat-card.dur::after    { background: #8b5cf6; }
    .stat-val { font-size: 34px; font-weight: 800; line-height: 1; margin-bottom: 6px; }
    .stat-card.total   .stat-val { color: #6366f1; }
    .stat-card.passed  .stat-val { color: #16a34a; }
    .stat-card.failed  .stat-val { color: #dc2626; }
    .stat-card.skipped .stat-val { color: #d97706; }
    .stat-card.rate    .stat-val { color: #2563eb; }
    .stat-card.dur     .stat-val { color: #7c3aed; }
    .stat-label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.8px; font-weight: 600; }

    /* ══ CONTENT AREA ══ */
    .content { max-width: 1400px; margin: 0 auto; padding: 24px 32px; }

    /* ══ ENV STRIP ══ */
    .env-strip {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 14px 20px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px 20px;
      font-size: 13px;
    }
    .env-item { display: flex; align-items: center; gap: 6px; }
    .env-key { color: #64748b; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
    .env-val { color: #1e293b; font-weight: 500; }
    .env-badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      background: #dcfce7;
      color: #15803d;
      border: 1px solid #86efac;
    }
    .env-badge.browser { background: #dbeafe; color: #1d4ed8; border-color: #93c5fd; }
    .env-sep { color: #cbd5e1; }

    /* ══ PROGRESS BAR ══ */
    .progress-wrap { margin-bottom: 20px; }
    .progress-track {
      height: 8px;
      border-radius: 99px;
      background: #e2e8f0;
      overflow: hidden;
      display: flex;
    }
    .seg { height: 100%; }
    .seg-passed  { background: #22c55e; }
    .seg-failed  { background: #ef4444; }
    .seg-skipped { background: #f59e0b; }

    /* ══ FILTER BAR ══ */
    .filter-bar {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 12px 18px;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .filter-group { display: flex; align-items: center; gap: 8px; }
    .filter-label { font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap; }
    .filter-sep { width: 1px; height: 20px; background: #e2e8f0; }
    .filter-check { display: flex; align-items: center; gap: 5px; cursor: pointer; font-size: 13px; color: #374151; user-select: none; }
    .filter-check input { accent-color: #22c55e; width: 14px; height: 14px; cursor: pointer; }
    .search-input {
      margin-left: auto;
      padding: 6px 14px;
      border-radius: 20px;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      font-size: 13px;
      color: #1e293b;
      outline: none;
      width: 220px;
    }
    .search-input:focus { border-color: #22c55e; }

    /* ══ TABLE ══ */
    .table-wrap {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow-x: auto;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    table { min-width: 1400px; width: 100%; border-collapse: collapse; }
    thead tr { background: #f8fafc; border-bottom: 2px solid #e2e8f0; }
    th {
      padding: 11px 13px;
      text-align: left;
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.7px;
      white-space: nowrap;
    }
    .test-row { border-bottom: 1px solid #f1f5f9; cursor: pointer; transition: background .1s; }
    .test-row:hover { background: #f8faff; }
    .detail-row { background: #f8faff; }
    td { padding: 11px 13px; font-size: 13px; vertical-align: middle; }
    .td-no { color: #94a3b8; font-weight: 600; font-size: 12px; text-align: center; width: 44px; }
    .td-suite { color: #475569; font-weight: 500; white-space: nowrap; }
    .td-name { max-width: 260px; }
    .test-title-text { color: #1e293b; font-weight: 500; line-height: 1.4; }
    .td-author { color: #475569; white-space: nowrap; }
    .td-file code { font-size: 11px; color: #6366f1; font-family: 'SF Mono', Consolas, monospace; white-space: nowrap; }
    .td-time { font-size: 11px; color: #64748b; white-space: nowrap; }
    .td-dur { font-size: 12px; color: #475569; font-weight: 600; white-space: nowrap; }
    .td-action { white-space: nowrap; }

    /* ══ BADGES ══ */
    .status-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      white-space: nowrap;
    }
    .s-passed   { background: #16a34a; color: #fff; }
    .s-failed   { background: #dc2626; color: #fff; }
    .s-timedOut { background: #dc2626; color: #fff; }
    .s-skipped  { background: #d97706; color: #fff; }
    .s-interrupted { background: #6b7280; color: #fff; }

    .priority-chip {
      display: inline-block;
      padding: 2px 9px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
    }
    .p-p0    { background: #fee2e2; color: #b91c1c; }
    .p-p1    { background: #fef3c7; color: #92400e; }
    .p-smoke { background: #e0f2fe; color: #0369a1; }
    .p-—, .p- { background: #f1f5f9; color: #94a3b8; }

    .tag-chip {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 11px;
      background: #f1f5f9;
      color: #475569;
      margin: 1px;
    }
    .retry-chip {
      display: inline-block;
      margin-left: 6px;
      padding: 1px 7px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 600;
      background: #fef3c7;
      color: #92400e;
      vertical-align: middle;
    }
    .no-action { color: #cbd5e1; font-size: 12px; }

    /* ══ ACTION BUTTONS ══ */
    .action-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 11px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      text-decoration: none;
      transition: opacity .15s, transform .1s;
      margin: 1px;
    }
    .action-btn:hover { opacity: 0.85; transform: scale(1.04); }
    .ss-btn    { background: #dbeafe; color: #1e40af; }
    .vid-btn   { background: #f3e8ff; color: #6b21a8; }
    .trace-btn { background: #fef3c7; color: #92400e; }

    /* ══ DETAIL PANEL ══ */
    .detail-panel {
      padding: 20px 24px;
      border-top: 2px solid #e2e8f0;
      animation: expandIn .2s ease;
    }
    @keyframes expandIn { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
    .detail-cols {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1fr;
      gap: 20px;
      margin-bottom: 16px;
    }
    .detail-section { min-width: 0; }
    .detail-section-title {
      font-size: 12px;
      font-weight: 700;
      color: #374151;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      margin-bottom: 10px;
      padding-bottom: 6px;
      border-bottom: 1px solid #e2e8f0;
    }
    .step-row {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 5px 0;
      border-bottom: 1px solid #f1f5f9;
      font-size: 12px;
    }
    .step-icon { flex-shrink: 0; font-size: 11px; margin-top: 1px; }
    .step-row.step-pass .step-icon { color: #16a34a; }
    .step-row.step-fail .step-icon { color: #dc2626; }
    .step-title { flex: 1; color: #374151; line-height: 1.4; }
    .step-dur { color: #94a3b8; font-size: 11px; white-space: nowrap; }
    .no-steps { font-size: 12px; color: #94a3b8; font-style: italic; }

    .ss-thumbs { display: flex; flex-wrap: wrap; gap: 8px; }
    .ss-thumb {
      width: 80px;
      cursor: pointer;
      border-radius: 6px;
      overflow: hidden;
      border: 2px solid #e2e8f0;
      transition: border-color .15s;
    }
    .ss-thumb:hover { border-color: #22c55e; }
    .ss-thumb img { width: 100%; height: 56px; object-fit: cover; display: block; }
    .ss-label { display: block; text-align: center; font-size: 10px; color: #64748b; padding: 3px 0; background: #f8fafc; }

    .detail-video video { width: 100%; border-radius: 6px; max-height: 160px; }

    .error-detail {
      display: flex;
      gap: 10px;
      background: #fff5f5;
      border: 1px solid #fecaca;
      border-left: 3px solid #ef4444;
      border-radius: 6px;
      padding: 12px;
    }
    .err-icon { color: #ef4444; font-size: 14px; flex-shrink: 0; margin-top: 2px; }
    pre { white-space: pre-wrap; word-break: break-word; font-size: 12px; color: #b91c1c; font-family: 'SF Mono', Consolas, monospace; line-height: 1.5; }

    /* ══ VIDEO MODAL ══ */
    #vid-modal {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 999;
      background: rgba(0,0,0,0.75);
      align-items: center;
      justify-content: center;
      animation: fadeIn .2s;
    }
    #vid-modal.open { display: flex; }
    @keyframes fadeIn { from{opacity:0} to{opacity:1} }
    .modal-box {
      background: #fff;
      border-radius: 14px;
      width: min(92vw, 900px);
      overflow: hidden;
      box-shadow: 0 32px 80px rgba(0,0,0,0.35);
      animation: slideUp .22s cubic-bezier(.4,0,.2,1);
    }
    @keyframes slideUp { from{transform:translateY(24px);opacity:0} to{transform:translateY(0);opacity:1} }
    .modal-hdr {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      border-bottom: 1px solid #e2e8f0;
      background: #f8fafc;
    }
    .modal-ttl { font-size: 14px; font-weight: 600; color: #1e293b; max-width: 80%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .modal-close {
      border: none; background: #e2e8f0; color: #64748b;
      width: 30px; height: 30px; border-radius: 50%;
      font-size: 16px; cursor: pointer; display: flex;
      align-items: center; justify-content: center; transition: background .15s;
    }
    .modal-close:hover { background: #cbd5e1; }
    .modal-body { background: #000; }
    .modal-body video { width: 100%; max-height: 68vh; display: block; }
    .modal-ftr { padding: 10px 18px; font-size: 12px; color: #94a3b8; text-align: center; background: #f8fafc; border-top: 1px solid #e2e8f0; }

    /* ══ LIGHTBOX ══ */
    #lightbox {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: rgba(0,0,0,0.88);
      align-items: center;
      justify-content: center;
      animation: fadeIn .2s;
    }
    #lightbox.open { display: flex; }
    #lightbox img { max-width: 92vw; max-height: 88vh; border-radius: 8px; box-shadow: 0 32px 80px rgba(0,0,0,0.5); }
    .lb-close {
      position: absolute;
      top: 18px; right: 22px;
      background: rgba(255,255,255,0.12);
      border: none; color: #fff;
      width: 36px; height: 36px; border-radius: 50%;
      font-size: 20px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
    }
    .lb-close:hover { background: rgba(255,255,255,0.2); }

    /* ══ FOOTER ══ */
    .footer {
      text-align: center;
      padding: 20px;
      font-size: 13px;
      color: #94a3b8;
      border-top: 1px solid #e2e8f0;
      margin-top: 28px;
      background: #fff;
    }
    .footer a { color: #22c55e; text-decoration: none; font-weight: 600; }

    @media (max-width: 1100px) {
      .stats-grid { grid-template-columns: repeat(3, 1fr); }
      .detail-cols { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 700px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .detail-cols { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>

<!-- ══ HEADER ══ -->
<div class="header">
  <div class="header-inner">
    ${logo ? `<img src="${logo}" class="header-logo" alt="Service Factor"/>` : ''}
    <div class="header-title">${this.e(this.reportTitle)}</div>
  </div>
  <div class="header-subtitle">${this.e(this.subtitle)}</div>
</div>

<!-- ══ STAT CARDS ══ -->
<div class="stats-section">
  <div class="stats-grid">
    <div class="stat-card total">
      <div class="stat-val">${this.tests.length}</div>
      <div class="stat-label">Total Tests</div>
    </div>
    <div class="stat-card passed">
      <div class="stat-val">${passed}</div>
      <div class="stat-label">Passed</div>
    </div>
    <div class="stat-card failed">
      <div class="stat-val">${failed}</div>
      <div class="stat-label">Failed</div>
    </div>
    <div class="stat-card skipped">
      <div class="stat-val">${skipped}</div>
      <div class="stat-label">Skipped</div>
    </div>
    <div class="stat-card rate">
      <div class="stat-val">${passRate}%</div>
      <div class="stat-label">Pass Rate</div>
    </div>
    <div class="stat-card dur">
      <div class="stat-val">${(duration / 1000).toFixed(1)}s</div>
      <div class="stat-label">Duration</div>
    </div>
  </div>
</div>

<!-- ══ CONTENT ══ -->
<div class="content">

  <!-- Env strip -->
  <div class="env-strip">
    <div class="env-item"><span class="env-key">Environment</span><span class="env-badge">${this.e(process.env.ENV?.toUpperCase() ?? 'N/A')}</span></div>
    <span class="env-sep">|</span>
    <div class="env-item"><span class="env-key">Browser</span><span class="env-badge browser">${this.e((process.env.BROWSERS ?? 'chromium').toUpperCase())}</span></div>
    <span class="env-sep">|</span>
    <div class="env-item"><span class="env-key">Platform</span><span class="env-val">${this.e(process.platform)}</span></div>
    <span class="env-sep">|</span>
    <div class="env-item"><span class="env-key">Workers</span><span class="env-val">${this.workers}</span></div>
    <span class="env-sep">|</span>
    <div class="env-item"><span class="env-key">Run ID</span><span class="env-val">${this.e(this.runId)}</span></div>
    <span class="env-sep">|</span>
    <div class="env-item"><span class="env-key">Started</span><span class="env-val">${this.e(this.fmtDate(new Date(this.startTime)))}</span></div>
  </div>

  <!-- Progress bar -->
  <div class="progress-wrap">
    <div class="progress-track">
      ${passed  ? `<div class="seg seg-passed"  style="width:${passedPct}%"></div>` : ''}
      ${failed  ? `<div class="seg seg-failed"  style="width:${failedPct}%"></div>` : ''}
      ${skipped ? `<div class="seg seg-skipped" style="width:${skippedPct}%"></div>` : ''}
    </div>
  </div>

  <!-- Filter bar -->
  <div class="filter-bar">
    ${allPriorities.length ? `
    <span class="filter-label">🏷 Priority:</span>
    <label class="filter-check"><input type="checkbox" checked data-filter="priority" data-val="all" onchange="applyFilters()"/> All</label>
    ${allPriorities.map(p => `<label class="filter-check"><input type="checkbox" checked data-filter="priority" data-val="${this.e(p.toLowerCase())}" onchange="applyFilters()"/> ${this.e(p)}</label>`).join('')}
    <div class="filter-sep"></div>` : ''}
    <span class="filter-label">📊 Status:</span>
    <label class="filter-check"><input type="checkbox" checked data-filter="status" data-val="all" onchange="applyFilters()"/> All</label>
    <label class="filter-check"><input type="checkbox" checked data-filter="status" data-val="passed" onchange="applyFilters()"> ✅ Passed</label>
    <label class="filter-check"><input type="checkbox" checked data-filter="status" data-val="failed" onchange="applyFilters()"> ❌ Failed</label>
    <label class="filter-check"><input type="checkbox" checked data-filter="status" data-val="skipped" onchange="applyFilters()"> ⏭ Skipped</label>
    <input class="search-input" type="text" placeholder="🔍 Search tests…" oninput="searchTests(this.value)"/>
  </div>

  <!-- Table -->
  <div class="table-wrap">
    <table id="results-table">
      <thead>
        <tr>
          <th>S.NO</th>
          <th>SUITE</th>
          <th>TEST NAME</th>
          <th>AUTHOR</th>
          <th>PRIORITY</th>
          <th>TAGS</th>
          <th>FILE</th>
          <th>START TIME</th>
          <th>END TIME</th>
          <th>DURATION</th>
          <th>STATUS</th>
          <th>SCREENSHOT</th>
          <th>VIDEO</th>
          <th>TRACE</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>

</div><!-- /content -->

<!-- ══ FOOTER ══ -->
<div class="footer">
  Built by <a href="mailto:shrikanth.hk@inapp.com">Shrikant Khairnar</a> | <a href="https://servicefactor.com" target="_blank">TMS Service Factor</a>
</div>

<!-- ══ VIDEO MODAL ══ -->
<div id="vid-modal" onclick="closeVidBackdrop(event)">
  <div class="modal-box">
    <div class="modal-hdr">
      <span class="modal-ttl" id="vid-title">Video Playback</span>
      <button class="modal-close" onclick="closeVid()">✕</button>
    </div>
    <div class="modal-body"><video id="vid-el" controls autoplay></video></div>
    <div class="modal-ftr">Press <kbd>Esc</kbd> to close</div>
  </div>
</div>

<!-- ══ LIGHTBOX ══ -->
<div id="lightbox" onclick="closeLightbox()">
  <button class="lb-close" onclick="closeLightbox()">✕</button>
  <img id="lb-img" src="" alt="screenshot"/>
</div>

<script>
  // ── Row expand/collapse ──────────────────────────────────────────────────
  function toggleDetail(i) {
    const row = document.getElementById('detail-' + i);
    if (!row) return;
    row.style.display = row.style.display === 'none' ? '' : 'none';
  }

  // ── Video modal ──────────────────────────────────────────────────────────
  function openVideo(src, title, e) {
    e.stopPropagation();
    document.getElementById('vid-el').src = src;
    document.getElementById('vid-title').textContent = title;
    document.getElementById('vid-modal').classList.add('open');
  }
  function closeVid() {
    const v = document.getElementById('vid-el');
    v.pause(); v.src = '';
    document.getElementById('vid-modal').classList.remove('open');
  }
  function closeVidBackdrop(e) { if (e.target === document.getElementById('vid-modal')) closeVid(); }

  // ── Screenshot lightbox ──────────────────────────────────────────────────
  function lightbox(src) {
    document.getElementById('lb-img').src = src;
    document.getElementById('lightbox').classList.add('open');
  }
  function closeLightbox() { document.getElementById('lightbox').classList.remove('open'); }
  function openScreenshot(i, e) {
    e.stopPropagation();
    toggleDetail(i);
  }

  // ── Keyboard ─────────────────────────────────────────────────────────────
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') { closeVid(); closeLightbox(); }
  });

  // ── Filters ─────────────────────────────────────────────────────────────
  function applyFilters() {
    const statusChecks = [...document.querySelectorAll('input[data-filter="status"]:checked')]
      .map(el => el.dataset.val);
    const priChecks = [...document.querySelectorAll('input[data-filter="priority"]:checked')]
      .map(el => el.dataset.val);
    const allStatus = statusChecks.includes('all');
    const allPri   = priChecks.includes('all') || priChecks.length === 0;

    document.querySelectorAll('.test-row').forEach(row => {
      const st  = row.dataset.status;
      const pri = row.dataset.priority;
      const matchStatus = allStatus || statusChecks.includes(st) || (st === 'timedout' && statusChecks.includes('failed'));
      const matchPri    = allPri || priChecks.includes(pri);
      row.style.display = matchStatus && matchPri ? '' : 'none';
    });
  }

  // ── Search ────────────────────────────────────────────────────────────────
  function searchTests(q) {
    const lq = q.toLowerCase();
    document.querySelectorAll('.test-row').forEach(row => {
      const name = row.querySelector('.test-title-text')?.textContent?.toLowerCase() ?? '';
      row.style.display = name.includes(lq) ? '' : 'none';
    });
  }
</script>
</body>
</html>`;

    fs.writeFileSync(path.join(this.outputDir, 'index.html'), html);
  }
}

export default CustomReporter;
