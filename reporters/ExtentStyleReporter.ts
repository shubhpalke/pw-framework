import type { Reporter, FullConfig, Suite, TestCase, TestResult, TestStep, FullResult } from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

type Step = { title: string; category: string; duration: number; error?: string; children: Step[] };

type Row = {
  steps: Step[];
  project: string; file: string; title: string; status: string;
  duration: number; error?: string; screenshot?: string; retry: number;
};

const esc = (s = '') => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const stripAnsi = (s = '') => s.replace(/\u001b\[[0-9;]*m/g, '');

const SHOWN = new Set(['test.step', 'pw:api', 'expect']);
const collectSteps = (steps: TestStep[]): Step[] =>
  steps.flatMap(st =>
    SHOWN.has(st.category)
      ? [{
          title: stripAnsi(st.title), category: st.category, duration: st.duration,
          error: st.error ? stripAnsi(st.error.message).split('\n')[0] : undefined,
          children: collectSteps(st.steps),
        }]
      : collectSteps(st.steps));

const renderSteps = (steps: Step[]): string =>
  steps.length
    ? `<ul class="steps">${steps.map(st => `<li class="${st.error ? 'bad' : 'ok'}">
        <span class="ic">${st.error ? '✘' : '✔'}</span> ${esc(st.title)}
        <span class="ms">${st.duration}ms</span>
        ${st.error ? `<div class="err">${esc(st.error)}</div>` : ''}
        ${renderSteps(st.children)}</li>`).join('')}</ul>`
    : '';

export default class ExtentStyleReporter implements Reporter {
  private rows: Row[] = [];
  private start = Date.now();
  private outDir: string;

  constructor(options: { outputDir?: string } = {}) {
    this.outDir = path.resolve(options.outputDir ?? 'reports');
  }

  onBegin(_c: FullConfig, _s: Suite) { this.start = Date.now(); }

  onTestEnd(test: TestCase, result: TestResult) {
    const shot = result.attachments.find(a => a.name === 'screenshot' && a.path);
    let screenshot: string | undefined;
    if (shot?.path && fs.existsSync(shot.path)) {
      screenshot = `data:image/png;base64,${fs.readFileSync(shot.path).toString('base64')}`;
    }
    this.rows.push({
      project: test.parent.project()?.name ?? '',
      file: path.basename(test.location.file),
      title: test.titlePath().slice(3).join(' › '),
      status: result.status,
      duration: result.duration,
      error: result.error ? stripAnsi(result.error.message) : undefined,
      screenshot,
      retry: result.retry,
      steps: collectSteps(result.steps),
    });
  }

  onEnd(_r: FullResult) {
    fs.mkdirSync(this.outDir, { recursive: true });
    const total = this.rows.length;
    const count = (s: string) => this.rows.filter(r => r.status === s).length;
    const passed = count('passed'), failed = count('failed') + count('timedOut'), skipped = count('skipped');
    const secs = ((Date.now() - this.start) / 1000).toFixed(1);
    const stamp = new Date().toLocaleString();

    const rows = this.rows.map((r, i) => {
      const cls = r.status === 'passed' ? 'pass' : r.status === 'skipped' ? 'skip' : 'fail';
      const detail = r.steps.length || r.error || r.screenshot
        ? `<tr class="detail" id="d${i}" style="display:none"><td colspan="5">
             ${r.steps.length ? `<b>Steps</b>${renderSteps(r.steps)}` : ''}
             ${r.error ? `<pre>${esc(r.error)}</pre>` : ''}
             ${r.screenshot ? `<img src="${r.screenshot}" alt="screenshot">` : ''}
           </td></tr>` : '';
      return `<tr class="${cls}" onclick="t(${i})" style="cursor:${detail ? 'pointer' : 'default'}">
        <td><span class="badge ${cls}">${esc(r.status.toUpperCase())}</span></td>
        <td>${esc(r.title)}</td><td>${esc(r.file)}</td><td>${esc(r.project)}</td>
        <td>${(r.duration / 1000).toFixed(2)}s</td></tr>${detail}`;
    }).join('');

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Automation Test Report</title><style>
      body{font-family:Segoe UI,Arial,sans-serif;margin:0;background:#f4f6f8;color:#222}
      header{background:#1f2937;color:#fff;padding:18px 28px}header h1{margin:0;font-size:22px}header small{color:#9ca3af}
      .cards{display:flex;gap:16px;padding:20px 28px}.card{flex:1;background:#fff;border-radius:8px;padding:16px;box-shadow:0 1px 3px #0002;text-align:center}
      .card b{display:block;font-size:30px}.card.p b{color:#16a34a}.card.f b{color:#dc2626}.card.s b{color:#d97706}
      table{width:calc(100% - 56px);margin:0 28px 28px;border-collapse:collapse;background:#fff;box-shadow:0 1px 3px #0002}
      th,td{padding:10px 12px;text-align:left;border-bottom:1px solid #e5e7eb;font-size:14px}th{background:#f9fafb}
      .badge{padding:3px 9px;border-radius:12px;color:#fff;font-size:12px;font-weight:600}
      .badge.pass{background:#16a34a}.badge.fail{background:#dc2626}.badge.skip{background:#d97706}
      pre{white-space:pre-wrap;background:#111827;color:#fca5a5;padding:12px;border-radius:6px;font-size:12px}
      ul.steps{list-style:none;margin:6px 0 10px;padding-left:18px}ul.steps ul.steps{padding-left:22px}
      .steps li{padding:3px 0;font-size:13px}.steps .ic{font-weight:700;margin-right:4px}
      .steps li.ok>.ic{color:#16a34a}.steps li.bad>.ic{color:#dc2626}.steps .ms{color:#9ca3af;font-size:11px;margin-left:6px}
      .steps .err{color:#b91c1c;font-size:12px;margin-left:20px}
      img{max-width:100%;border:1px solid #ddd;border-radius:6px;margin-top:8px}
    </style></head><body>
      <header><h1>Automation Test Report</h1><small>Generated ${esc(stamp)} · Duration ${secs}s</small></header>
      <div class="cards">
        <div class="card"><b>${total}</b>Total</div>
        <div class="card p"><b>${passed}</b>Passed</div>
        <div class="card f"><b>${failed}</b>Failed</div>
        <div class="card s"><b>${skipped}</b>Skipped</div>
      </div>
      <table><thead><tr><th>Status</th><th>Test</th><th>File</th><th>Project</th><th>Time</th></tr></thead><tbody>${rows}</tbody></table>
      <script>function t(i){var e=document.getElementById('d'+i);if(e)e.style.display=e.style.display==='none'?'table-row':'none'}</script>
    </body></html>`;

    const file = path.join(this.outDir, 'extent-report.html');
    fs.writeFileSync(file, html);
    console.log(`\nReport: ${file}`);
  }
}
