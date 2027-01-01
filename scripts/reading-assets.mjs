import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { load } from 'cheerio';
import sharp from 'sharp';
import subsetFont from 'subset-font';

// Cloudflare caches /_astro/ immutably. Never reuse a name for different bytes.
async function asset(name, extension, bytes) {
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
  const url = `/_astro/${name}.${hash}.${extension}`;
  await fs.writeFile('dist' + url, bytes);
  return url;
}

export async function readingAssets(files) {
  const font = files.find(f => /mulish-latin-wght-normal\..*\.woff2$/.test(f));
  if (!font) throw new Error('Missing Mulish Latin font');

  // One cacheable variable font shared across pages. Include ASCII for dynamic
  // controls and code samples, and rebuild the glyph set when new posts appear.
  const glyphs = new Set(Array.from({length: 95}, (_, i) => String.fromCharCode(i + 32)));
  for (const file of files.filter(f => f.endsWith('.html'))) {
    const $ = load(await fs.readFile(file, 'utf8'));
    $('script,style').remove();
    for (const char of $('body').text()) glyphs.add(char);
  }
  // Keeping glyph names preserves text rasterization on 1x desktop displays.
  const bytes = await subsetFont(await fs.readFile(font), [...glyphs].sort().join(''), {
    targetFormat: 'woff2',
    glyphNames: true
  });
  const fontUrl = await asset('mulish-latin-wght-normal', 'woff2', bytes);

  // CSS masks use only alpha. Retain every alpha value and leave the favicon intact.
  const icon = '/images/site/brain-gray.webp';
  const {data, info} = await sharp('dist' + icon).toColourspace('srgb')
    .ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for (let i = 0; i < data.length; i += 4) data.fill(0, i, i + 3);
  const mask = await sharp(data, {raw:info}).webp({lossless:true, effort:6}).toBuffer();
  const maskUrl = await asset('brain-mask', 'webp', mask);
  const original = '/' + path.relative('dist', font).split(path.sep).join('/');
  return {
    fontUrl,
    rewrite(css) { return css.replaceAll(original, fontUrl).replaceAll(icon, maskUrl); }
  };
}
