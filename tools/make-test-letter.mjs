#!/usr/bin/env node
// Writes out/test-letter.pdf: a one-page A4 dummy letter for the walk-through.
//   node tools/make-test-letter.mjs
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const OUT = new URL('../out/', import.meta.url).pathname;
await mkdir(OUT, { recursive: true });

const html = `<!doctype html><meta charset="utf-8">
<style>
  body { font: 11pt/1.5 Georgia, serif; margin: 0; }
  .page { padding: 25mm 20mm; }
  .sender { margin-bottom: 18mm; }
  .recipient { margin-left: 95mm; margin-bottom: 18mm; }
  .stamp { border: 2px solid #b00; color: #b00; padding: 4mm; font: bold 14pt sans-serif;
           text-align: center; margin: 10mm 0; }
</style>
<div class="page">
  <div class="sender">EXPÉDITEUR TEST<br>1 rue de l'Exemple<br>00000 VILLE-TEST</div>
  <div class="recipient">DESTINATAIRE TEST<br>2 avenue du Modèle<br>00000 VILLE-TEST</div>
  <p>Objet : lettre de test — ne pas envoyer</p>
  <div class="stamp">DOCUMENT DE TEST — NE PAS ENVOYER</div>
  <p>Madame, Monsieur,</p>
  <p>Ce document sert uniquement à tester le parcours de commande de la lettre
     recommandée en ligne jusqu'à la page de paiement. Il ne doit pas être envoyé.</p>
  <p>Veuillez agréer, Madame, Monsieur, mes salutations distinguées.</p>
</div>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html);
await page.pdf({ path: OUT + 'test-letter.pdf', format: 'A4', printBackground: true });
await browser.close();
console.log('Wrote', OUT + 'test-letter.pdf');
