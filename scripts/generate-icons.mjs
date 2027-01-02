import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

function buildCyberRoninSvg(rx) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">'
    + '<defs>'
    + '<radialGradient id="bg" cx="50%" cy="44%" r="68%"><stop offset="0%" stop-color="#132248"/><stop offset="55%" stop-color="#080d1e"/><stop offset="100%" stop-color="#03050c"/></radialGradient>'
    + '<radialGradient id="aura" cx="50%" cy="48%" r="48%"><stop offset="0%" stop-color="#22d3ee" stop-opacity="0.52"/><stop offset="55%" stop-color="#a855f7" stop-opacity="0.22"/><stop offset="100%" stop-color="#03050c" stop-opacity="0"/></radialGradient>'
    + '<linearGradient id="rim" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#22d3ee"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#fbbf24"/></linearGradient>'
    + '<linearGradient id="kasa" x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" stop-color="#334155"/><stop offset="48%" stop-color="#111a30"/><stop offset="100%" stop-color="#060a16"/></linearGradient>'
    + '<linearGradient id="blade" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#0284c7"/><stop offset="45%" stop-color="#22d3ee"/><stop offset="82%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>'
    + '<linearGradient id="gold" x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#d97706"/></linearGradient>'
    + '<clipPath id="cp"><rect width="512" height="512" rx="' + rx + '"/></clipPath>'
    + '</defs>'
    + '<g clip-path="url(#cp)">'
    + '<rect width="512" height="512" fill="url(#bg)"/>'
    + '<rect width="512" height="512" fill="url(#aura)"/>'
    + (rx > 0 ? '<rect x="14" y="14" width="484" height="484" rx="' + Math.max(0, rx - 14) + '" fill="none" stroke="url(#rim)" stroke-width="12"/>' : '')
    // Glowing orbital ring
    + '<circle cx="256" cy="256" r="174" fill="none" stroke="#22d3ee" stroke-opacity="0.28" stroke-width="5" stroke-dasharray="48 18 12 18"/>'
    // Curved Diagonal Plasma Katana behind Ronin
    + '<path d="M84 416 Q246 254 434 74 L444 96 Q266 276 106 432 Z" fill="url(#blade)"/>'
    + '<path d="M98 424 Q256 266 438 84" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>'
    // Layered Ronin Shoulders & Menpo Silhouette
    + '<path d="M126 426 L168 332 L256 352 L344 332 L386 426 Z" fill="#0b1224" stroke="#38bdf8" stroke-width="6" stroke-linejoin="round"/>'
    + '<polygon points="256,364 278,392 256,420 234,392" fill="#22d3ee" stroke="#e0f2fe" stroke-width="4"/>'
    + '<path d="M188 262 L324 262 L310 326 L256 354 L202 326 Z" fill="#060a16" stroke="#475569" stroke-width="5"/>'
    // Fierce Glowing Cyber Visor Eyes
    + '<polygon points="196,274 248,284 244,300 202,292" fill="#22d3ee"/>'
    + '<polygon points="316,274 264,284 268,300 310,292" fill="#22d3ee"/>'
    + '<polygon points="204,280 244,288 242,294 206,288" fill="#ffffff"/>'
    + '<polygon points="308,280 268,288 270,294 306,288" fill="#ffffff"/>'
    // Menpo Steel Jaw Lines
    + '<path d="M214 316 L256 334 L298 316" fill="none" stroke="#94a3b8" stroke-width="6" stroke-linecap="round"/>'
    // Signature Wide Concave Cyber Ronin Kasa (Hat)
    + '<path d="M62 256 Q160 198 256 118 Q352 198 450 256 Q352 232 256 232 Q160 232 62 256 Z" fill="url(#kasa)" stroke="#94a3b8" stroke-width="6" stroke-linejoin="round"/>'
    + '<path d="M68 254 Q162 230 256 230 Q350 230 444 254" fill="none" stroke="#22d3ee" stroke-width="8" stroke-linecap="round"/>'
    // Radial Kasa Ribs
    + '<path d="M256 122 L152 240 M256 122 L256 230 M256 122 L360 240" stroke="#64748b" stroke-width="4" stroke-opacity="0.7"/>'
    // Golden Crescent Maedate Forehead Crest
    + '<path d="M256 174 C228 142 204 106 184 74 C214 96 238 118 256 146 C274 118 298 96 328 74 C308 106 284 142 256 174 Z" fill="url(#gold)" stroke="#fef9c3" stroke-width="3" stroke-linejoin="round"/>'
    + '<polygon points="256,142 268,168 256,192 244,168" fill="#fef08a"/>'
    + '</g></svg>';
}

const outDir = path.resolve(import.meta.dirname, '..', 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

const svgAny = buildCyberRoninSvg(112);
const svgMask = buildCyberRoninSvg(0);

fs.writeFileSync(path.join(outDir, 'favicon.svg'), svgAny, 'utf8');
fs.writeFileSync(path.join(outDir, 'icon-maskable.svg'), svgMask, 'utf8');

function renderPng(svg, size, outFile) {
  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: size } });
  const png = resvg.render().asPng();
  fs.writeFileSync(path.join(outDir, outFile), png);
}

renderPng(svgAny, 192, 'icon-192.png');
renderPng(svgAny, 512, 'icon-512.png');
renderPng(svgMask, 192, 'icon-maskable-192.png');
renderPng(svgMask, 512, 'icon-maskable-512.png');
renderPng(svgAny, 180, 'apple-touch-icon.png');

console.log('Generated 7 static PWA icons in public/icons/');
