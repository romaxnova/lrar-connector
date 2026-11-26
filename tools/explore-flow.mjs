#!/usr/bin/env node
// Records the structure of each page of the laposte.fr online registered letter flow
// while YOU drive the browser. It never clicks, types or submits anything.
//
//   node tools/explore-flow.mjs [startUrl]
//
// - Opens a visible browser with a persistent profile (./.profile), so you log in once.
// - On every page load, and whenever you press Enter in this terminal, it snapshots the
//   current page: URL, title, headings, form controls (label, role, id, name, type,
//   required, options) and buttons, into out/flow.json, plus a screenshot.
// - It records no field values. It skips the screenshot when a password or card field is
//   on the page, and it never reads inside cross-origin iframes (payment providers).
// - Stop at the payment page. Type q + Enter to quit.

import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import readline from 'node:readline';

const START = process.argv[2] || 'https://www.laposte.fr/lettre-recommandee-en-ligne';
const OUT = new URL('../out/', import.meta.url).pathname;
const PROFILE = new URL('../.profile/', import.meta.url).pathname;

await mkdir(OUT, { recursive: true });
const steps = [];

const ctx = await chromium.launchPersistentContext(PROFILE, {
  headless: Boolean(process.env.HEADLESS), // for testing only; the walk-through is headed
  locale: 'fr-FR',
  timezoneId: 'Europe/Paris',
  viewport: { width: 1280, height: 900 },
  // Use the installed Google Chrome if available: CHROME=1 node tools/explore-flow.mjs
  ...(process.env.CHROME ? { channel: 'chrome' } : {}),
});
const page = ctx.pages()[0] || (await ctx.newPage());

// Runs in the page. Returns structure only, never values.
function describePage() {
  const txt = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  const labelOf = (el) => {
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
    const by = el.getAttribute('aria-labelledby');
    if (by) return by.split(/\s+/).map((id) => txt(document.getElementById(id))).join(' ');
    if (el.id) {
      const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (l) return txt(l);
    }
    const wrap = el.closest('label');
    if (wrap) return txt(wrap);
    return el.getAttribute('placeholder') || el.getAttribute('title') || '';
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
  };
  const attrs = (el) => {
    const data = {};
    for (const a of el.attributes) if (a.name.startsWith('data-')) data[a.name] = a.value.slice(0, 80);
    return data;
  };
  const sensitive = (el) =>
    el.type === 'password' || /^cc-/.test(el.getAttribute('autocomplete') || '');

  const controls = [...document.querySelectorAll('input, select, textarea, [role=radio], [role=checkbox], [role=combobox], [role=switch]')]
    .filter((el) => el.type !== 'hidden')
    .map((el) => ({
      tag: el.tagName.toLowerCase(),
      type: el.getAttribute('type') || undefined,
      role: el.getAttribute('role') || undefined,
      id: el.id || undefined,
      name: el.getAttribute('name') || undefined,
      label: labelOf(el),
      required: el.required || el.getAttribute('aria-required') === 'true' || undefined,
      autocomplete: el.getAttribute('autocomplete') || undefined,
      accept: el.getAttribute('accept') || undefined,
      visible: visible(el),
      sensitive: sensitive(el) || undefined,
      options: el.tagName === 'SELECT' ? [...el.options].slice(0, 40).map((o) => txt(o)) : undefined,
      data: attrs(el),
    }));

  const buttons = [...document.querySelectorAll('button, [role=button], input[type=submit], a[href]')]
    .filter(visible)
    .map((el) => ({
      tag: el.tagName.toLowerCase(),
      text: txt(el) || el.getAttribute('aria-label') || el.value || '',
      id: el.id || undefined,
      type: el.getAttribute('type') || undefined,
      href: el.tagName === 'A' ? el.getAttribute('href') : undefined,
      data: attrs(el),
    }))
    .filter((b) => b.tag !== 'a' || /recommand|suivant|continuer|valider|panier|payer|paiement|commande|retour/i.test(b.text));

  return {
    url: location.href,
    title: document.title,
    headings: [...document.querySelectorAll('h1, h2, h3')].filter(visible).map(txt).slice(0, 30),
    // Short visible texts that look like prices, to locate the price breakdown.
    prices: [...document.querySelectorAll('body *')]
      .filter((el) => el.children.length === 0 && /\d+[,.]\d{2}\s?€/.test(el.textContent) && visible(el))
      .map((el) => txt(el.parentElement))
      .filter((v, i, a) => a.indexOf(v) === i)
      .slice(0, 40),
    iframes: [...document.querySelectorAll('iframe')].map((f) => {
      try { return new URL(f.src, location.href).host; } catch { return f.src; }
    }),
    controls,
    buttons,
    hasSensitive: controls.some((c) => c.sensitive),
  };
}

let n = 0;
async function snapshot(reason) {
  try {
    await page.waitForLoadState('domcontentloaded');
    const info = await page.evaluate(describePage);
    n += 1;
    const shot = info.hasSensitive ? null : `step-${String(n).padStart(2, '0')}.png`;
    if (shot) await page.screenshot({ path: OUT + shot, fullPage: true });
    steps.push({ n, at: new Date().toISOString(), reason, screenshot: shot, ...info });
    await writeFile(OUT + 'flow.json', JSON.stringify(steps, null, 2));
    console.log(`#${n} [${reason}] ${info.title} — ${info.url}` +
      `\n    ${info.controls.length} controls, ${info.buttons.length} buttons` +
      (info.hasSensitive ? ', password/card field present: no screenshot' : ''));
  } catch (e) {
    console.log('snapshot failed:', e.message.split('\n')[0]);
  }
}

page.on('framenavigated', (f) => {
  if (f === page.mainFrame()) setTimeout(() => snapshot('navigation'), 2500);
});

const r = await page.goto(START, { waitUntil: 'domcontentloaded' }).catch((e) => {
  console.log('goto failed:', e.message.split('\n')[0]);
  return null;
});
if (r && r.status() >= 400) {
  console.log(`HTTP ${r.status()} on ${START}: probably blocked (Akamai). Note it in the report.`);
}

console.log('\nDrive the browser yourself. Enter = snapshot this page, q + Enter = quit.');
console.log('STOP at the payment page. Do not enter card details while this runs.\n');

const rl = readline.createInterface({ input: process.stdin });
rl.on('line', async (line) => {
  if (line.trim().toLowerCase() === 'q') {
    rl.close();
    await ctx.close();
    console.log(`Saved ${steps.length} steps to ${OUT}flow.json`);
    process.exit(0);
  }
  await snapshot('manual');
});
