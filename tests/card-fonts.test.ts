// Social cards: text outside basic Latin must render from the loaded fonts,
// never from a "dynamic font" download, which Google Fonts answered with 400
// and so dropped the character (Yoga Founders Network, Dec 5 2026: a ₹ price; same setup here).
// Fetches the font files from jsDelivr, so it needs the network.
// Run: npx tsx --test tests/card-fonts.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { ImageResponse } from 'next/og';
import { loadCardFonts } from '../lib/social/card-fonts';

const SAMPLES = [
  'Workshop fee ₹ 2,500 · €40 · £35 · ¥4000 · $50',
  'Łódź · Zürich · São Paulo · Kraków · Ærøskøbing · Şişli · Đà Lạt',
  'Yoga “Nidra” — 8–10 am',
  // Dec 6 2026 (Yoga Founders Network): a ◆ was dropped the same way.
  'Breath ◆ Move ◇ Rest • ● ○ ■ □ ▶ ★ ☆ ✓ ✦ ♦ → ← ↑ ↓',
];

async function dynamicFontCalls(text: string, family: string, weight: number): Promise<string[]> {
  const fonts = await loadCardFonts();
  const seen: string[] = [];
  const orig = console.error;
  console.error = (...args: unknown[]) => { seen.push(args.map(String).join(' ')); };
  try {
    const res = new ImageResponse(
      h('div', { style: { display: 'flex', fontFamily: family, fontWeight: weight, fontSize: 40 } }, text),
      { width: 1080, height: 300, fonts },
    );
    await res.arrayBuffer();
  } finally {
    console.error = orig;
  }
  return seen.filter((m) => /dynamic font/i.test(m));
}

for (const [family, weight] of [['Manrope', 500], ['Manrope', 700], ['Manrope', 800]] as const) {
  for (const text of SAMPLES) {
    test(`${family} ${weight} renders "${text.slice(0, 24)}" from loaded fonts`, async () => {
      assert.deepEqual(await dynamicFontCalls(text, family, weight), []);
    });
  }
}
