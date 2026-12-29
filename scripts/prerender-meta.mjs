import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const OG_DIR = path.join(DIST, 'og');
const SITE_URL = 'https://jrucs.com';

const catalog = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'generated', 'catalog.json'), 'utf8')
);
const feedPath = path.join(ROOT, 'src', 'generated', 'feed.json');
const feedData = fs.existsSync(feedPath)
  ? JSON.parse(fs.readFileSync(feedPath, 'utf8'))
  : { posts: [] };

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolvePublicFile(relUrl) {
  if (!relUrl) return null;
  const clean = relUrl.replace(/^\//, '').split('?')[0];
  const inDist = path.join(DIST, clean);
  if (fs.existsSync(inDist)) return inDist;
  const inPublic = path.join(PUBLIC_DIR, clean);
  if (fs.existsSync(inPublic)) return inPublic;
  return null;
}

function findCardThumb(setId, preferredSlugs) {
  const setCards = catalog.cards.filter((c) => c.set === setId && c.hasImage);
  const picks = [];
  for (const slug of preferredSlugs) {
    const match = setCards.find((c) => c.slug === slug);
    if (match) {
      const file = resolvePublicFile(match.largeUrl || match.thumbUrl);
      if (file) picks.push(file);
    }
  }
  for (const card of setCards) {
    if (picks.length >= 4) break;
    const file = resolvePublicFile(card.largeUrl || card.thumbUrl);
    if (file && !picks.includes(file)) picks.push(file);
  }
  return picks;
}

async function createOgBanner(outFile, imagePaths, bgColors, bgImagePath = null) {
  const W = 1200;
  const H = 630;
  const count = Math.min(imagePaths.length, 4);
  if (count === 0) return;

  const cardW = 264;
  const cardH = 456;
  const gap = 24;
  const totalW = cardW * count + gap * (count - 1);
  const startX = Math.round((W - totalW) / 2);
  const topY = Math.round((H - cardH) / 2);

  let base;
  if (bgImagePath && fs.existsSync(bgImagePath)) {
    const scrim = Buffer.from(
      `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="rgba(10,8,18,0.45)"/></svg>`
    );
    base = await sharp(bgImagePath)
      .resize(W, H, { fit: 'cover' })
      .composite([{ input: scrim }])
      .png()
      .toBuffer();
  } else {
    base = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="g" cx="50%" cy="42%" r="70%">
          <stop offset="0%" stop-color="${bgColors[0]}"/>
          <stop offset="58%" stop-color="${bgColors[1]}"/>
          <stop offset="100%" stop-color="${bgColors[2]}"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
    </svg>`);
  }

  const composites = [];
  for (let i = 0; i < count; i++) {
    const buf = await sharp(imagePaths[i])
      .resize(cardW, cardH, { fit: 'cover' })
      .png()
      .toBuffer();
    composites.push({
      input: buf,
      left: startX + i * (cardW + gap),
      top: topY,
    });
  }

  await sharp(base)
    .composite(composites)
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(outFile);
}

function injectMeta(template, { title, description, url, image, imageWidth, imageHeight }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeUrl = escapeHtml(url);
  const safeImg = escapeHtml(image);

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${safeUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/,
    `<meta property="og:image" content="${safeImg}" />`
  );
  if (imageWidth && imageHeight) {
    html = html.replace(
      /<meta\s+property="og:image:width"[\s\S]*?\/>/,
      `<meta property="og:image:width" content="${imageWidth}" />`
    );
    html = html.replace(
      /<meta\s+property="og:image:height"[\s\S]*?\/>/,
      `<meta property="og:image:height" content="${imageHeight}" />`
    );
  } else {
    html = html.replace(/<meta\s+property="og:image:width"[\s\S]*?\/>\s*/, '');
    html = html.replace(/<meta\s+property="og:image:height"[\s\S]*?\/>\s*/, '');
  }
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/,
    `<meta name="twitter:image" content="${safeImg}" />`
  );

  return html;
}

function writeRouteHtml(routePath, html) {
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  const targetDir = clean ? path.join(DIST, clean) : DIST;
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html);
}

async function main() {
  fs.mkdirSync(OG_DIR, { recursive: true });

  const nebulaBg = resolvePublicFile('/bg/nebula-hero.webp');
  const megafaunaCover = resolvePublicFile('/decks/megafauna.webp');

  // 1. Generate 1200x630 JPEG Open Graph banners
  const alchemyPicks = findCardThumb('alchemy', [
    'steampunk-paladin',
    'portland-pygmy-dragon',
    'blue-whale',
    'theravada-druid',
  ]);
  const megafaunaPicks = [
    ...(megafaunaCover ? [megafaunaCover] : []),
    ...findCardThumb('megafauna', ['woolly-mammoth', 'yellowstone', 'pcr-amplification']),
  ].slice(0, 4);
  const godsPicks = findCardThumb('gods', []);
  const camelotPicks = findCardThumb('camelot', [
    'king-arthur-pendragon',
    'excalibur-blade-of-britain',
    'camelot-seat-of-kings',
    'mordred-the-usurper',
  ]);
  const romePicks = findCardThumb('rome', [
    'marcus-tullius-cicero',
    'gaius-julius-caesar',
    'aqua-appia',
    'crossing-the-rubicon',
  ]);
  const hellasPicks = findCardThumb('hellas', [
    'socrates-of-athens',
    'leonidas-at-the-hot-gates',
    'pythia-of-delphi',
    'the-parthenon',
  ]);
  const homePicks = [
    alchemyPicks[0],
    megafaunaPicks[0],
    camelotPicks[0] || alchemyPicks[1],
    godsPicks[0] || alchemyPicks[2],
  ].filter(Boolean);

  await createOgBanner(path.join(OG_DIR, 'home.jpg'), homePicks, ['#2d2048', '#171124', '#0c0914'], nebulaBg);
  await createOgBanner(path.join(OG_DIR, 'alchemy.jpg'), alchemyPicks, ['#2d2048', '#171124', '#0c0914'], nebulaBg);
  await createOgBanner(path.join(OG_DIR, 'megafauna.jpg'), megafaunaPicks, ['#233328', '#131b16', '#0a0e0c']);
  await createOgBanner(path.join(OG_DIR, 'gods.jpg'), godsPicks, ['#311f3d', '#191022', '#0d0912'], nebulaBg);
  await createOgBanner(path.join(OG_DIR, 'camelot.jpg'), camelotPicks, ['#332714', '#1b150b', '#0d0a06']);
  await createOgBanner(path.join(OG_DIR, 'rome.jpg'), romePicks, ['#4a1b1b', '#261010', '#120808']);
  await createOgBanner(path.join(OG_DIR, 'hellas.jpg'), hellasPicks, ['#3a1d14', '#1d0e0a', '#0c0605']);

  const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

  // 2. Write static HTML with HTTP 200 + tailored OG tags for top-level routes
  writeRouteHtml(
    '/',
    injectMeta(template, {
      title: 'JRUCS — Reconfigurable Universal Card System',
      description:
        'An open-source, Tarot-sized trading card game system. Explore Alchemy, Megafauna, and Gods card galleries, read the rules, or print your own decks.',
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/og/home.jpg`,
      imageWidth: 1200,
      imageHeight: 630,
    })
  );

  writeRouteHtml(
    '/rules',
    injectMeta(template, {
      title: 'JRUCS Rules & Game Systems',
      description:
        'Read the Universal JRUCS rules alongside game systems for Alchemy, Megafauna, and Gods.',
      url: `${SITE_URL}/rules`,
      image: `${SITE_URL}/og/home.jpg`,
      imageWidth: 1200,
      imageHeight: 630,
    })
  );

  writeRouteHtml(
    '/contribute',
    injectMeta(template, {
      title: 'Create Your Own Cards — JRUCS',
      description:
        'Every JRUCS card starts as a YAML spec and renders to 300+ DPI print-ready PNGs. Learn how to print at home or design your own cards.',
      url: `${SITE_URL}/contribute`,
      image: `${SITE_URL}/og/home.jpg`,
      imageWidth: 1200,
      imageHeight: 630,
    })
  );

  writeRouteHtml(
    '/playtest',
    injectMeta(template, {
      title: 'JRUCS Playtester & Deckbuilder',
      description:
        'Build custom JRUCS decks across all sets and goldfish them in an interactive browser tabletop sandbox with 10-card hands, tap/untap, and YAML export.',
      url: `${SITE_URL}/playtest`,
      image: `${SITE_URL}/og/home.jpg`,
      imageWidth: 1200,
      imageHeight: 630,
    })
  );

  writeRouteHtml(
    '/feed',
    injectMeta(template, {
      title: 'JRUCS Feed',
      description:
        'Follow JRUCS development updates, playtesting notes, card previews, and print runs — powered by an open GitHub feed.',
      url: `${SITE_URL}/feed`,
      image: `${SITE_URL}/og/home.jpg`,
      imageWidth: 1200,
      imageHeight: 630,
    })
  );

  // 3. Write static HTML for each set gallery (/sets/alchemy, /sets/megafauna, /sets/gods, /sets/camelot)
  for (const set of catalog.sets) {
    const ogFile = path.join(OG_DIR, `${set.id}.jpg`);
    const ogImg = fs.existsSync(ogFile)
      ? `${SITE_URL}/og/${set.id}.jpg`
      : `${SITE_URL}/og/home.jpg`;
    const title =
      set.cardCount > 0
        ? `JRUCS ${set.name} — Card Gallery`
        : `JRUCS ${set.name} — Coming Soon`;
    writeRouteHtml(
      `/sets/${set.id}`,
      injectMeta(template, {
        title,
        description: set.description,
        url: `${SITE_URL}/sets/${set.id}`,
        image: ogImg,
        imageWidth: 1200,
        imageHeight: 630,
      })
    );
  }

  // 4. Write static HTML for every individual card (/card/:set/:slug)
  let cardPages = 0;
  for (const card of catalog.cards) {
    const stats = card.combat ? ` (${card.combat})` : '';
    const descParts = [
      `${card.type}${stats} · JRUCS ${card.setName}`,
      ...card.rulesText,
      card.flavorText || '',
    ].filter(Boolean);
    const description = descParts.join(' — ').slice(0, 240);
    const image = card.largeUrl
      ? `${SITE_URL}${card.largeUrl}`
      : `${SITE_URL}/og/${card.set}.jpg`;

    writeRouteHtml(
      `/card/${card.set}/${card.slug}`,
      injectMeta(template, {
        title: `${card.name} — JRUCS ${card.setName}`,
        description,
        url: `${SITE_URL}/card/${card.set}/${card.slug}`,
        image,
      })
    );
    cardPages++;
  }

  // 5. Write static HTML for every feed post (/feed/:slug)
  let feedPages = 0;
  for (const post of feedData.posts || []) {
    const description = (post.excerpt || `${post.title} — JRUCS Feed`).slice(0, 240);
    const image =
      post.images && post.images.length > 0
        ? `${SITE_URL}${post.images[0]}`
        : `${SITE_URL}/og/home.jpg`;
    writeRouteHtml(
      `/feed/${post.slug}`,
      injectMeta(template, {
        title: `${post.title} — JRUCS Feed`,
        description,
        url: `${SITE_URL}/feed/${post.slug}`,
        image,
      })
    );
    feedPages++;
  }

  console.log(
    `Prerendered OG metadata for ${4 + catalog.sets.length} main/set routes, ${cardPages} card pages, and ${feedPages} feed posts.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
