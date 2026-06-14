# Playwright Local Setup Guide

A step-by-step guide for setting up an existing **Playwright + TypeScript** automation framework (cloned from git) on a local machine.

---

## 1. Prerequisites

Install these before touching the framework. Each is required.

| Tool | Why it's needed | Recommended version |
|------|-----------------|---------------------|
| **Node.js** | Runtime for Playwright + npm | Latest LTS — **20.x, 22.x, or 24.x** (minimum 20+) |
| **npm** | Installs project dependencies | Ships with Node.js |
| **Git** | Clone and pull the framework repo | Any recent version |
| **VS Code** (recommended) | Editor + Playwright extension | Latest |

### Install Node.js
Download the LTS installer from <https://nodejs.org/en/download> and run it. On Windows use the `.msi`; on macOS use the `.pkg`; on Linux use a package manager or `nvm`.

Verify after install:
```bash
node -v      # should print v20.x.x or higher
npm -v       # confirms npm came with it
```

### Install Git
Download from <https://git-scm.com/downloads> and verify:
```bash
git --version
```

### Install VS Code (optional but recommended)
Download from <https://code.visualstudio.com/download>, then add the official **Playwright Test for VSCode** extension (publisher: Microsoft). It gives you a test sidebar, run/debug buttons next to each test, and live locator highlighting.

---

## 2. Clone the framework

```bash
git clone https://github.com/Team-Management-Systems/sf-automation.git
cd <repo-folder>
```

If the repo is private (e.g. an org repo), make sure your git credentials or SSH key are configured first, otherwise the clone will fail with an auth error.

To switch to the branch you need:
```bash
git checkout <branch-name>
git pull
```

---

## 3. Install project dependencies

From inside the repo folder:

```bash
npm install
```

This reads `package.json` and downloads everything into a local `node_modules` folder — including Playwright itself, TypeScript, and any framework-specific libraries (reporters, dotenv, etc.).

**Tip:** If you want an install that exactly matches the committed `package-lock.json` (preferred when joining an existing project so versions match the team), use:
```bash
npm ci
```
`npm ci` is cleaner and more reproducible than `npm install` for an existing locked project.

---

## 4. Install the Playwright browsers

`npm install` brings in the Playwright **library**, but the actual browser binaries (Chromium, Firefox, WebKit) are downloaded separately:

```bash
npx playwright install
```

On **Linux**, also pull the OS-level system libraries the browsers depend on:
```bash
npx playwright install --with-deps
```

To install just one browser (e.g. if your framework only runs Chromium):
```bash
npx playwright install chromium
```

Browsers are cached outside the project (e.g. `~/.cache/ms-playwright` on Linux/macOS, `%USERPROFILE%\AppData\Local\ms-playwright` on Windows), so they are shared across projects and not committed to git.

---

## 5. Configure the environment

This is the step most often missing from a fresh clone, because secrets and environment values are **not** committed to git.

1. **Check for an env template.** Look for a `.env.example`, `.env.sample`, or a section in the repo's README. Copy it:
   ```bash
   cp .env.example .env
   ```
   Then fill in real values — base URL, test login credentials, API keys, etc.

2. **Review `playwright.config.ts`.** This central config file controls:
   - `baseURL` — the application under test
   - `projects` — which browsers/devices run
   - `timeout`, `retries`, `workers`
   - `reporter` — HTML, list, JUnit, etc.
   - `use` block — headless on/off, trace, screenshot, video settings

3. **Confirm any framework-specific config.** If the framework uses separate locator/action classes or custom fixtures, check there are no hard-coded paths or machine-specific values that need adjusting.

---

## 6. Verify the installation

Confirm Playwright is available:
```bash
npx playwright --version
```

Confirm the browsers are present (dry run lists what's installed without re-downloading):
```bash
npx playwright install --dry-run
```

---

## 7. Run the tests

Run everything (headless, in parallel, across all configured projects):
```bash
npx playwright test
```

Common variations:

| Goal | Command |
|------|---------|
| Run in a visible browser | `npx playwright test --headed` |
| Run one file | `npx playwright test tests/example.spec.ts` |
| Run one project/browser | `npx playwright test --project=chromium` |
| Filter by test title | `npx playwright test -g "login"` |
| Open the interactive UI mode | `npx playwright test --ui` |
| Step-through debug mode | `npx playwright test --debug` |
| Show the last HTML report | `npx playwright show-report` |

> If the repo defines npm scripts (check the `"scripts"` section of `package.json`), prefer those — e.g. `npm test` or `npm run test:regression` — since they encode the team's intended flags.

---

## 8. Recommended VS Code workflow

With the Playwright extension installed:
- Open the **Testing** tab in the sidebar to see all tests as a tree.
- Click the green arrow next to any test to run it.
- Use **Pick locator** and **Record at cursor** to generate selectors live against the running browser.
- Set breakpoints in the `.ts` file and use the extension's debug button.

---

## 9. Troubleshooting

| Symptom | Likely cause / fix |
|---------|--------------------|
| `command not found: npx` | Node.js not installed or not on PATH — reinstall and reopen the terminal. |
| Clone fails with auth error | Missing/incorrect git credentials or SSH key for a private repo. |
| Tests fail with "Executable doesn't exist" | Browsers not installed — run `npx playwright install`. |
| Browser launch fails on Linux | Missing system libs — run `npx playwright install --with-deps`. |
| Tests fail on baseURL / login | `.env` not created or values not filled in. |
| Browser download blocked / times out | Firewall or proxy blocking the download; configure `HTTPS_PROXY` or check network policy. |
| Version mismatch vs. teammates | Use `npm ci` instead of `npm install` to match the lockfile. |
| Out of disk space during install | Browser binaries need a few hundred MB; free space and retry. |

---

## Quick reference — full setup from scratch

```bash
# 1. Clone
git clone <repo-url>
cd <repo-folder>

# 2. Install dependencies (matches lockfile)
npm ci

# 3. Install browsers
npx playwright install        # add --with-deps on Linux

# 4. Set up environment
cp .env.example .env          # then edit values

# 5. Verify
npx playwright --version

# 6. Run
npx playwright test --ui
```

---

*Requirements current as of June 2026: Node.js 20.x / 22.x / 24.x, supported on Windows 11+, macOS 13+, and Debian 12/13 or Ubuntu 22.04/24.04.*
