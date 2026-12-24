import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const CACHE_REPOS = path.join(ROOT, '.cache', 'repos');
const PUBLIC_CARDS_DIR = path.join(ROOT, 'public', 'generated', 'cards');
const PUBLIC_DECKS_DIR = path.join(ROOT, 'public', 'generated', 'decks');
const PUBLIC_FEED_DIR = path.join(ROOT, 'public', 'generated', 'feed');
const SRC_GENERATED_DIR = path.join(ROOT, 'src', 'generated');

const args = new Set(process.argv.slice(2));
const SHOULD_PULL = args.has('--pull');
const FORCE_IMAGES = args.has('--force');

const REPOS = [
  { key: 'alchemy', url: 'https://github.com/jrucs/alchemy.git' },
  { key: 'megafauna', url: 'https://github.com/jrucs/megafauna.git' },
  { key: 'gods', url: 'https://github.com/jrucs/gods.git' },
  { key: 'camelot', url: 'https://github.com/jrucs/camelot.git' },
  { key: 'rome', url: 'https://github.com/jrucs/rome.git' },
  { key: 'hellas', url: 'https://github.com/jrucs/hellas.git' },
  { key: 'arabian-nights', url: 'https://github.com/jrucs/arabian-nights.git' },
  { key: 'jrucs-rules', url: 'https://github.com/jrucs/jrucs-rules.git' },
  { key: 'alchemy-contrib', url: 'https://github.com/jrucs/alchemy-contrib.git' },
  { key: 'alchemy-packaging', url: 'https://github.com/jrucs/alchemy-packaging.git' },
  { key: 'dot-github', url: 'https://github.com/jrucs/.github.git' },
  { key: 'jrucs-feed', url: 'https://github.com/jrucs/jrucs-feed.git' },
];

const ELEMENT_ORDER = {
  alchemy: ['air', 'fire', 'water', 'earth', 'neutral'],
  megafauna: ['life', 'neutral'],
  gods: ['gnosis', 'grace', 'wrath', 'neutral'],
  camelot: ['valorous', 'dolorous', 'neutral'],
  rome: ['optimates', 'populares', 'neutral'],
  hellas: ['logos', 'thymos', 'pathos', 'neutral'],
  'arabian-nights': ['court', 'jinn', 'voyagers', 'thieves', 'cursed'],
};

const EXCLUDED_CARD_NAMES = new Set([]);

const ELEMENT_META = {
  air: {
    name: 'Air',
    symbol: '🜁',
    color: '#d4a017',
    amazonUrl: 'https://www.amazon.com/dp/B0H9TLC6RP',
    status: 'available',
  },
  fire: {
    name: 'Fire',
    symbol: '🜂',
    color: '#c93b2b',
    amazonUrl: 'https://www.amazon.com/dp/B0H9VDF7QD',
    status: 'available',
  },
  water: {
    name: 'Water',
    symbol: '🜄',
    color: '#2368a2',
    amazonUrl: 'https://www.amazon.com/dp/B0H9VN7R6S',
    status: 'available',
  },
  earth: {
    name: 'Earth',
    symbol: '🜃',
    color: '#2e7d4f',
    amazonUrl: 'https://www.amazon.com/dp/B0HVW8QG86',
    status: 'available',
  },
  life: {
    name: 'Life',
    symbol: '🌎',
    color: '#2b7a4b',
    status: 'available',
  },
  gnosis: {
    name: 'Gnosis',
    symbol: '✦',
    color: '#7c4dff',
    status: 'available',
  },
  grace: {
    name: 'Grace',
    symbol: '⚜',
    color: '#2a9d8f',
    status: 'available',
  },
  wrath: {
    name: 'Wrath',
    symbol: '⚔',
    color: '#b83227',
    status: 'available',
  },
  valorous: {
    name: 'Valorous',
    symbol: '✠',
    color: '#c99700',
    status: 'coming-soon',
  },
  dolorous: {
    name: 'Dolorous',
    symbol: '☾',
    color: '#5b37c9',
    status: 'coming-soon',
  },
  optimates: {
    name: 'Optimates',
    symbol: '⚖',
    color: '#6b2d5c',
    status: 'coming-soon',
  },
  populares: {
    name: 'Populares',
    symbol: '⚑',
    color: '#b83227',
    status: 'coming-soon',
  },
  logos: {
    name: 'Logos',
    symbol: 'Φ',
    color: '#c87d4b',
    status: 'coming-soon',
  },
  thymos: {
    name: 'Thymos',
    symbol: 'Λ',
    color: '#9e2a2b',
    status: 'coming-soon',
  },
  pathos: {
    name: 'Pathos',
    symbol: 'Ψ',
    color: '#7a3b4e',
    status: 'coming-soon',
  },
  court: {
    name: 'Abbasid Court',
    symbol: '۞',
    color: '#1d3b6b',
    status: 'coming-soon',
  },
  jinn: {
    name: 'Smokeless Fire',
    symbol: '✹',
    color: '#115c63',
    status: 'coming-soon',
  },
  voyagers: {
    name: 'Voyagers & Merchants',
    symbol: '⎈',
    color: '#184b7a',
    status: 'coming-soon',
  },
  thieves: {
    name: 'Bazaar & Forty Thieves',
    symbol: '⚷',
    color: '#7c2520',
    status: 'coming-soon',
  },
  cursed: {
    name: 'Maghrebi & Cursed Realms',
    symbol: '◈',
    color: '#3c2159',
    status: 'coming-soon',
  },
  neutral: {
    name: 'Neutral',
    symbol: '◇',
    color: '#6b7280',
    status: 'available',
  },
};

function ensureRepos() {
  fs.mkdirSync(CACHE_REPOS, { recursive: true });
  for (const repo of REPOS) {
    const dest = path.join(CACHE_REPOS, repo.key);
    if (!fs.existsSync(dest)) {
      console.log(`Cloning ${repo.url} -> ${dest}`);
      execFileSync('git', ['clone', '--depth', '1', repo.url, dest], {
        stdio: 'inherit',
      });
    } else if (SHOULD_PULL) {
      console.log(`Pulling ${repo.key}...`);
      execFileSync('git', ['-C', dest, 'pull', '--ff-only'], {
        stdio: 'inherit',
      });
    }
  }
}

function walkFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, results);
    } else {
      results.push(full);
    }
  }
  return results;
}

function slugify(str) {
  return str
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function encodeGithubPath(relPath) {
  return relPath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

function parseCardYaml(rawText, fallbackName) {
  try {
    const doc = yaml.load(rawText);
    if (doc && typeof doc === 'object') {
      const card = doc.card && typeof doc.card === 'object' ? doc.card : doc;
      return normalizeCardObj(card, fallbackName);
    }
  } catch {
    // Fallback below for minor YAML indentation/quoting issues
  }

  const card = { name: fallbackName, text: [], prompt: [], notes: [] };
  let currentList = null;
  for (const line of rawText.split(/\r?\n/)) {
    const kv = line.match(/^\s{1,6}(name|type|cost|combat):\s*(.*)$/);
    if (kv) {
      currentList = null;
      const val = kv[2].trim().replace(/^["']|["']$/g, '');
      if (val) card[kv[1]] = val;
      continue;
    }
    const listHeader = line.match(/^\s{1,6}(text|prompt|notes):\s*$/);
    if (listHeader) {
      currentList = listHeader[1];
      continue;
    }
    const listItem = line.match(/^\s*-\s+(.*)$/);
    if (listItem && currentList) {
      card[currentList].push(listItem[1].trim().replace(/^["']|["']$/g, ''));
    }
  }
  return normalizeCardObj(card, fallbackName);
}

function normalizeCardObj(card, fallbackName) {
  const toArray = (v) => {
    if (!v) return [];
    if (Array.isArray(v)) {
      return v
        .map((item) => {
          if (typeof item === 'string') return item.trim();
          if (item && typeof item === 'object') {
            return Object.entries(item)
              .map(([k, val]) => `${k}: ${val ?? ''}`.trim())
              .join(' ');
          }
          return String(item ?? '').trim();
        })
        .filter(Boolean);
    }
    return [String(v).trim()].filter(Boolean);
  };

  const rawTextLines = toArray(card.text);
  // Strip any accidentally nested prompt items that leaked into text
  const cleanTextLines = [];
  const leakedPrompt = [];
  for (const line of rawTextLines) {
    if (/^prompt:/i.test(line) || /^Use a \d+:\d+ aspect ratio/i.test(line)) {
      leakedPrompt.push(line);
    } else {
      cleanTextLines.push(line);
    }
  }

  const explicitRules = toArray(card['rules-text'] ?? card.rulesText);
  const explicitFlavor = toArray(card['flavor-text'] ?? card.flavorText);

  let flavorText = explicitFlavor.length > 0 ? explicitFlavor.join('\n') : null;
  let rulesText = explicitRules.length > 0 ? explicitRules : cleanTextLines;

  if (explicitRules.length === 0 && !flavorText && cleanTextLines.length >= 1) {
    const last = cleanTextLines[cleanTextLines.length - 1];
    const looksLikeFlavor =
      /\s[-–—―]\s*[A-Z0-9"']/.test(last) ||
      /―/.test(last) ||
      (/^["'“]/.test(last) && /["'”]\s*[-–—―]/.test(last));
    if (looksLikeFlavor) {
      flavorText = last;
      rulesText = cleanTextLines.slice(0, -1);
    }
  }

  const cost =
    card.cost !== undefined && card.cost !== null ? String(card.cost).trim() : '';
  const combat =
    card.combat !== undefined && card.combat !== null
      ? String(card.combat).trim()
      : null;

  return {
    name: card.name ? String(card.name).trim() : fallbackName,
    type: card.type ? String(card.type).trim() : '',
    cost,
    combat,
    rulesText,
    flavorText,
    prompt: [...toArray(card.prompt), ...leakedPrompt],
    notes: toArray(card.notes),
  };
}

function computeCostValue(cost) {
  if (!cost) return 0;
  let total = 0;
  const nums = cost.match(/\d+/g);
  if (nums) {
    for (const n of nums) total += parseInt(n, 10);
  }
  // Count elemental symbols (alchemical unicode + M/P/V in Gods)
  const symbols = cost.replace(/[\d\s,+/xX-]/g, '');
  total += Array.from(symbols).length;
  return total;
}

function parseCombat(combat) {
  if (!combat) return { attack: null, defense: null };
  const m = combat.match(/^(-?\d+|X|\*)\s*\/\s*(-?\d+|X|\*)$/i);
  if (!m) return { attack: null, defense: null };
  const a = /^-?\d+$/.test(m[1]) ? parseInt(m[1], 10) : 0;
  const d = /^-?\d+$/.test(m[2]) ? parseInt(m[2], 10) : 0;
  return { attack: a, defense: d };
}

function normalizeType(str) {
  return str
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function inferTypeFromCategory(category) {
  const lower = category.toLowerCase();
  if (lower.includes('animal')) return 'Animal';
  if (lower.includes('park')) return 'Park';
  if (lower.includes('realm')) return 'Realm';
  if (lower.includes('event')) return 'Event';
  if (lower.includes('creature')) return 'Creature';
  if (lower.includes('resource')) return 'Resource';
  if (lower.includes('win condition')) return 'Win Condition';
  if (lower.includes('disciple')) return 'Disciple';
  if (lower.includes('miracle')) return 'Miracle';
  if (lower.includes('relic')) return 'Relic';
  if (lower.includes('belief')) return 'Belief';
  if (lower.includes('spell') || lower.includes('artifact')) return 'Spell / Artifact';
  if (lower.includes('copy')) return 'Spell';
  return 'Card';
}

function extractSubtype(category) {
  const parts = category.split('/').filter(Boolean);
  if (parts.length <= 1) return null;
  const leaf = parts[parts.length - 1];
  if (leaf.toLowerCase() === 'misc') return null;
  return leaf
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function scanSet(setId, repoKey, setName, setCode) {
  const repoDir = path.join(CACHE_REPOS, repoKey);
  const files = walkFiles(repoDir);
  const entries = new Map();

  for (const absPath of files) {
    const ext = path.extname(absPath).toLowerCase();
    const isYaml = ext === '.yaml' || ext === '.yml';
    const isImage = ext === '.png' || ext === '.jpg' || ext === '.jpeg';
    if (!isYaml && !isImage) continue;

    const relPath = path.relative(repoDir, absPath).split(path.sep).join('/');
    const parts = relPath.split('/');
    if (parts.length < 2) continue;
    const topDir = parts[0].toLowerCase();
    if (topDir === 'sources' || topDir === 'packaging' || topDir === 'prototypes' || topDir === 'scripts') continue;

    const stem = path.basename(absPath, ext);
    if (stem.startsWith('_')) continue;

    const isMegafauna = setId === 'megafauna';
    const element = isMegafauna ? 'life' : parts[0].toLowerCase();
    const category = isMegafauna
      ? parts.slice(0, -1).join('/') || 'general'
      : parts.slice(1, -1).join('/') || 'general';
    const dirRel = parts.slice(0, -1).join('/');
    const key = `${dirRel.normalize('NFC').toLowerCase()}::${stem.normalize('NFC').toLowerCase()}`;

    if (!entries.has(key)) {
      entries.set(key, {
        element,
        category,
        stem,
        yamlPath: null,
        yamlRel: null,
        pngPath: null,
        pngRel: null,
      });
    }
    const item = entries.get(key);
    if (isYaml) {
      item.yamlPath = absPath;
      item.yamlRel = relPath;
    } else if (isImage) {
      item.pngPath = absPath;
      item.pngRel = relPath;
    }
  }

  // Second pass: only include cards with images and exclude blocked card names
  const rawCards = [];
  for (const item of entries.values()) {
    if (!item.pngPath) continue;
    const rawYaml = item.yamlPath ? fs.readFileSync(item.yamlPath, 'utf8') : null;
    const parsed = rawYaml
      ? parseCardYaml(rawYaml, item.stem)
      : {
          name: item.stem,
          type: inferTypeFromCategory(item.category),
          cost: '',
          combat: null,
          rulesText: [],
          flavorText: null,
          prompt: [],
          notes: [],
        };

    if (
      EXCLUDED_CARD_NAMES.has(parsed.name.toLowerCase()) ||
      EXCLUDED_CARD_NAMES.has(item.stem.toLowerCase())
    ) {
      continue;
    }

    const type = normalizeType(parsed.type || inferTypeFromCategory(item.category));
    const { attack, defense } = parseCombat(parsed.combat);

    rawCards.push({
      set: setId,
      setName,
      setCode,
      repoKey,
      name: parsed.name,
      element: item.element,
      category: item.category,
      subtype: extractSubtype(item.category),
      type,
      cost: parsed.cost,
      costValue: computeCostValue(parsed.cost),
      combat: parsed.combat,
      attack,
      defense,
      rulesText: parsed.rulesText,
      flavorText: parsed.flavorText,
      prompt: parsed.prompt,
      notes: parsed.notes,
      pngPath: item.pngPath,
      pngRel: item.pngRel,
      yamlRel: item.yamlRel,
      rawYaml,
    });
  }

  // Sort by element order, then card name
  const order = ELEMENT_ORDER[setId] || [];
  rawCards.sort((a, b) => {
    const ea = order.indexOf(a.element);
    const eb = order.indexOf(b.element);
    const oa = ea === -1 ? 99 : ea;
    const ob = eb === -1 ? 99 : eb;
    if (oa !== ob) return oa - ob;
    return a.name.localeCompare(b.name);
  });

  // Assign card numbers & unique slugs
  const usedSlugs = new Set();
  const cards = rawCards.map((c, idx) => {
    let baseSlug = slugify(c.name) || `card-${idx + 1}`;
    let slug = baseSlug;
    if (usedSlugs.has(slug)) {
      slug = `${c.element}-${baseSlug}`;
    }
    let counter = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${counter++}`;
    }
    usedSlugs.add(slug);

    return {
      ...c,
      id: `${setId}/${slug}`,
      slug,
      cardNumber: idx + 1,
    };
  });

  return cards;
}

async function runPool(items, concurrency, worker) {
  let index = 0;
  const workers = Array.from({ length: concurrency }, async () => {
    while (index < items.length) {
      const current = items[index++];
      await worker(current);
    }
  });
  await Promise.all(workers);
}

async function generateImages(cards) {
  let generated = 0;
  let skipped = 0;

  const jobs = cards.filter((c) => c.pngPath);
  console.log(`Processing ${jobs.length} card images (thumb + large WebP)...`);

  await runPool(jobs, 8, async (card) => {
    const outDir = path.join(PUBLIC_CARDS_DIR, card.set);
    fs.mkdirSync(outDir, { recursive: true });

    const thumbFile = path.join(outDir, `${card.slug}-thumb.webp`);
    const largeFile = path.join(outDir, `${card.slug}-large.webp`);

    const srcStat = fs.statSync(card.pngPath);
    const thumbFresh =
      !FORCE_IMAGES &&
      fs.existsSync(thumbFile) &&
      fs.statSync(thumbFile).mtimeMs >= srcStat.mtimeMs;
    const largeFresh =
      !FORCE_IMAGES &&
      fs.existsSync(largeFile) &&
      fs.statSync(largeFile).mtimeMs >= srcStat.mtimeMs;

    if (thumbFresh && largeFresh) {
      skipped++;
      return;
    }

    const input = sharp(card.pngPath);
    if (!thumbFresh) {
      await input
        .clone()
        .resize({ width: 380, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(thumbFile);
    }
    if (!largeFresh) {
      await input
        .clone()
        .resize({ width: 760, withoutEnlargement: true })
        .webp({ quality: 86 })
        .toFile(largeFile);
    }
    generated++;
  });

  console.log(`Images ready: ${generated} processed, ${skipped} cached.`);
}

function buildSetMeta(setId, code, name, tagline, description, repoUrl, cards) {
  const order = ELEMENT_ORDER[setId] || [];
  const counts = new Map();
  for (const c of cards) {
    counts.set(c.element, (counts.get(c.element) || 0) + 1);
  }

  const elements = order
    .filter(
      (el) =>
        counts.has(el) ||
        (setId === 'alchemy' && el === 'earth') ||
        (setId === 'megafauna' && el === 'life') ||
        (setId === 'gods' && (el === 'grace' || el === 'wrath')) ||
        (setId === 'camelot' && (el === 'valorous' || el === 'dolorous')) ||
        (setId === 'rome' && (el === 'optimates' || el === 'populares'))
    )
    .map((el) => {
      const meta = ELEMENT_META[el] || {
        name: el,
        symbol: '◇',
        color: '#6b7280',
      };
      return {
        id: el,
        name: meta.name,
        symbol: meta.symbol,
        color: meta.color,
        count: counts.get(el) || 0,
        ...(meta.amazonUrl ? { amazonUrl: meta.amazonUrl } : {}),
        ...(meta.status ? { status: meta.status } : {}),
      };
    });

  return {
    id: setId,
    code,
    name,
    tagline,
    description,
    repoUrl,
    cardCount: cards.length,
    imageCount: cards.filter((c) => Boolean(c.pngPath)).length,
    elements,
  };
}

function scanArabianNights() {
  const repoDir = path.join(CACHE_REPOS, 'arabian-nights');
  const factions = ['court', 'jinn', 'voyagers', 'thieves', 'cursed'];
  const rawCards = [];
  const usedSlugs = new Set();

  const costValueOf = (costStr) => {
    if (!costStr) return 0;
    let total = 0;
    let numBuf = '';
    for (const ch of Array.from(costStr)) {
      if (/\d/.test(ch)) {
        numBuf += ch;
      } else if (!/\s/.test(ch)) {
        if (numBuf) {
          total += Number(numBuf);
          numBuf = '';
        }
        total += 1;
      }
    }
    if (numBuf) total += Number(numBuf);
    return total;
  };

  for (const fac of factions) {
    const jsonPath = path.join(repoDir, 'cards', `${fac}.json`);
    if (!fs.existsSync(jsonPath)) continue;
    const list = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    for (const c of list) {
      const idLower = String(c.id || '').toLowerCase();
      const nameSlug = String(c.name || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);
      const imgRel = `renders/cards/${fac}/${idLower}-${nameSlug}.jpg`;
      const imgFull = path.join(repoDir, imgRel);
      const pngPath = fs.existsSync(imgFull) ? imgFull : null;

      let baseSlug = slugify(c.name) || idLower;
      let slug = baseSlug;
      if (usedSlugs.has(slug)) slug = `${fac}-${baseSlug}`;
      let counter = 2;
      while (usedSlugs.has(slug)) slug = `${baseSlug}-${counter++}`;
      usedSlugs.add(slug);

      const rulesText = String(c.text || '')
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const hasStats = c.power !== null && c.power !== undefined && c.health !== null && c.health !== undefined;

      rawCards.push({
        id: `arabian-nights/${slug}`,
        slug,
        cardNumber: rawCards.length + 1,
        set: 'arabian-nights',
        setName: 'Arabian Nights',
        setCode: 'ARN',
        repoKey: 'arabian-nights',
        name: c.name,
        element: fac,
        category: c.type,
        subtype: c.subtype || null,
        type: c.subtype ? `${c.subtype} ${c.type}` : c.type,
        cost: c.cost || '',
        costValue: costValueOf(c.cost || ''),
        combat: hasStats ? `${c.power}/${c.health}` : null,
        attack: hasStats ? Number(c.power) : null,
        defense: hasStats ? Number(c.health) : null,
        rulesText,
        flavorText: c.flavor || null,
        prompt: c.art_brief ? [c.art_brief] : [],
        notes: c.keywords && c.keywords.length ? [`Keywords: ${c.keywords.join(', ')}`] : [],
        pngPath,
        pngRel: pngPath ? imgRel : null,
        yamlRel: `cards/${fac}.json`,
        rawYaml: JSON.stringify(c, null, 2),
      });
    }
  }
  return rawCards;
}

function readDoc(repoKey, relPath) {
  const full = path.join(CACHE_REPOS, repoKey, relPath);
  return fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '';
}

async function generateDeckCovers() {
  fs.mkdirSync(PUBLIC_DECKS_DIR, { recursive: true });
  const packagingDir = path.join(CACHE_REPOS, 'alchemy-packaging', 'box');
  for (const el of ['air', 'fire', 'water', 'earth']) {
    const src = path.join(packagingDir, el, 'front.png');
    if (!fs.existsSync(src)) continue;
    const out = path.join(PUBLIC_DECKS_DIR, `alchemy-${el}.webp`);
    const srcStat = fs.statSync(src);
    if (
      !FORCE_IMAGES &&
      fs.existsSync(out) &&
      fs.statSync(out).mtimeMs >= srcStat.mtimeMs
    ) {
      continue;
    }
    await sharp(src)
      .rotate(90)
      .resize({ width: 420, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(out);
  }

  const camelotCoverSrc = path.join(CACHE_REPOS, 'camelot', 'packaging', 'cover.jpg');
  if (fs.existsSync(camelotCoverSrc)) {
    const out = path.join(PUBLIC_DECKS_DIR, 'camelot.webp');
    const srcStat = fs.statSync(camelotCoverSrc);
    if (
      FORCE_IMAGES ||
      !fs.existsSync(out) ||
      fs.statSync(out).mtimeMs < srcStat.mtimeMs
    ) {
      await sharp(camelotCoverSrc)
        .resize({ width: 420, withoutEnlargement: true })
        .webp({ quality: 86 })
        .toFile(out);
    }
  }

  const godsCoverSrc = path.join(CACHE_REPOS, 'gods', 'packaging', 'cover.jpg');
  if (fs.existsSync(godsCoverSrc)) {
    const out = path.join(PUBLIC_DECKS_DIR, 'gods.webp');
    const srcStat = fs.statSync(godsCoverSrc);
    if (
      FORCE_IMAGES ||
      !fs.existsSync(out) ||
      fs.statSync(out).mtimeMs < srcStat.mtimeMs
    ) {
      await sharp(godsCoverSrc)
        .resize({ width: 420, withoutEnlargement: true })
        .webp({ quality: 86 })
        .toFile(out);
    }
  }

  const romeCoverSrc = path.join(CACHE_REPOS, 'rome', 'packaging', 'cover.jpg');
  if (fs.existsSync(romeCoverSrc)) {
    for (const out of [
      path.join(PUBLIC_DECKS_DIR, 'rome.webp'),
      path.join(ROOT, 'public', 'decks', 'rome.webp'),
    ]) {
      const srcStat = fs.statSync(romeCoverSrc);
      if (
        FORCE_IMAGES ||
        !fs.existsSync(out) ||
        fs.statSync(out).mtimeMs < srcStat.mtimeMs
      ) {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        await sharp(romeCoverSrc)
          .resize(480, 720, { fit: 'cover' })
          .webp({ quality: 86 })
          .toFile(out);
      }
    }
  }

  const hellasCoverSrc = path.join(CACHE_REPOS, 'hellas', 'packaging', 'cover.jpg');
  if (fs.existsSync(hellasCoverSrc)) {
    for (const out of [
      path.join(PUBLIC_DECKS_DIR, 'hellas.webp'),
      path.join(ROOT, 'public', 'decks', 'hellas.webp'),
    ]) {
      const srcStat = fs.statSync(hellasCoverSrc);
      if (
        FORCE_IMAGES ||
        !fs.existsSync(out) ||
        fs.statSync(out).mtimeMs < srcStat.mtimeMs
      ) {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        await sharp(hellasCoverSrc)
          .resize(480, 738, { fit: 'fill' })
          .webp({ quality: 88 })
          .toFile(out);
      }
    }
  }
}

async function main() {
  ensureRepos();
  fs.mkdirSync(SRC_GENERATED_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_CARDS_DIR, { recursive: true });
  await generateDeckCovers();

  // Copy logo
  const logoSrc = path.join(CACHE_REPOS, 'dot-github', 'logo.png');
  if (fs.existsSync(logoSrc)) {
    fs.copyFileSync(logoSrc, path.join(ROOT, 'public', 'logo.png'));
  }

  const alchemyCards = scanSet('alchemy', 'alchemy', 'Alchemy', 'ALC');
  const megafaunaCards = scanSet('megafauna', 'megafauna', 'Megafauna', 'MEG');
  const godsCards = scanSet('gods', 'gods', 'Gods', 'GOD');
  const camelotCards = scanSet('camelot', 'camelot', 'Camelot', 'CAM');
  const romeCards = scanSet('rome', 'rome', 'Rome', 'ROM');
  const hellasCards = scanSet('hellas', 'hellas', 'Hellas', 'HEL');
  const arabianNightsCards = scanArabianNights();
  const allRaw = [...alchemyCards, ...megafaunaCards, ...godsCards, ...camelotCards, ...arabianNightsCards, ...romeCards, ...hellasCards];

  await generateImages(allRaw);

  const cards = allRaw.map((c) => {
    const hasImage = Boolean(c.pngPath);
    return {
      id: c.id,
      slug: c.slug,
      cardNumber: c.cardNumber,
      set: c.set,
      setName: c.setName,
      setCode: c.setCode,
      name: c.name,
      element: c.element,
      category: c.category,
      subtype: c.subtype,
      type: c.type,
      cost: c.cost,
      costValue: c.costValue,
      combat: c.combat,
      attack: c.attack,
      defense: c.defense,
      rulesText: c.rulesText,
      flavorText: c.flavorText,
      prompt: c.prompt,
      notes: c.notes,
      hasImage,
      thumbUrl: hasImage ? `/generated/cards/${c.set}/${c.slug}-thumb.webp` : null,
      largeUrl: hasImage ? `/generated/cards/${c.set}/${c.slug}-large.webp` : null,
      rawImageUrl: c.pngRel
        ? `https://raw.githubusercontent.com/jrucs/${c.repoKey}/main/${encodeGithubPath(c.pngRel)}`
        : null,
      githubYamlUrl: c.yamlRel
        ? `https://github.com/jrucs/${c.repoKey}/blob/main/${encodeGithubPath(c.yamlRel)}`
        : null,
      githubImageUrl: c.pngRel
        ? `https://github.com/jrucs/${c.repoKey}/blob/main/${encodeGithubPath(c.pngRel)}`
        : null,
      rawYaml: c.rawYaml,
    };
  });

  const sets = [
    buildSetMeta(
      'alchemy',
      'ALC',
      'Alchemy',
      'Magical Cyberpunk in the Near Future',
      'The year is 2104. Magic is seeping into our universe. Alchemists roam the Earth battling one another.',
      'https://github.com/jrucs/alchemy',
      alchemyCards
    ),
    buildSetMeta(
      'megafauna',
      'MEG',
      'Megafauna',
      'Shared-Deck Giant Animals',
      "You are a park ranger, bent on introducing extinct megafauna into the National Parks. You're not alone. A competing ranger has their own vision.",
      'https://github.com/jrucs/megafauna',
      megafaunaCards
    ),
    buildSetMeta(
      'gods',
      'GOD',
      'Gods',
      'Competing Deities & Disciples',
      'The more disciples a god has, the more powerful they are. As a minor deity, your goal is to create a religion that subsumes all others, either by killing the nonbelievers or converting them to yours, the true religion.',
      'https://github.com/jrucs/gods',
      godsCards
    ),
    buildSetMeta(
      'camelot',
      'CAM',
      'Camelot',
      'Valorous Arthur vs. Dolorous Mordred',
      'It is the 6th century. Claim the throne as the valorous Arthur or dolorous Mordred.',
      'https://github.com/jrucs/camelot',
      camelotCards
    ),
    buildSetMeta(
      'arabian-nights',
      'ARN',
      'Arabian Nights',
      'Five Factions · 250 Tarot Folios from One Thousand and One Nights',
      'Genies, sorcerers, sultans, and desert legends drawn from One Thousand and One Nights—five 50-card tarot factions illustrated in the watercolor tradition of Edmund Dulac.',
      'https://github.com/jrucs/arabian-nights',
      arabianNightsCards
    ),
    buildSetMeta(
      'rome',
      'ROM',
      'Rome',
      'Optimates vs. Populares for the Senate',
      'It is the 1st century BC. Control the Roman Senate as the Optimates or Populares—by eliminating rivals, building public works, or swaying the Curia.',
      'https://github.com/jrucs/rome',
      romeCards
    ),
    buildSetMeta(
      'hellas',
      'HEL',
      'Hellas',
      'Logos, Thymos & Pathos — Plato’s Tripartite Soul',
      'It is Classical Greece. Command Logos, Thymos, or Pathos — the three parts of Plato’s tripartite soul.',
      'https://github.com/jrucs/hellas',
      hellasCards
    ),
  ];

  const catalog = {
    generatedAt: new Date().toISOString(),
    sets,
    cards,
  };

  fs.writeFileSync(
    path.join(SRC_GENERATED_DIR, 'catalog.json'),
    JSON.stringify(catalog, null, 2)
  );

  const docs = {
    generatedAt: new Date().toISOString(),
    orgReadme: readDoc('dot-github', 'profile/README.md'),
    jrucsRules: readDoc('jrucs-rules', 'README.md'),
    alchemyRules: readDoc('alchemy', 'README.md'),
    megafaunaRules: readDoc('megafauna', 'README.md'),
    godsRules: readDoc('gods', 'README.md'),
    camelotRules: readDoc('camelot', 'README.md'),
    romeRules: readDoc('rome', 'README.md'),
    hellasRules: readDoc('hellas', 'README.md'),
    arabianNightsRules: readDoc('arabian-nights', 'docs/rules.md') || readDoc('arabian-nights', 'README.md'),
    alchemyContrib: readDoc('alchemy-contrib', 'README.md'),
  };

  fs.writeFileSync(
    path.join(SRC_GENERATED_DIR, 'docs.json'),
    JSON.stringify(docs, null, 2)
  );

  // Sync jrucs-feed posts (WOW format: posts/<folder>/README.md + local images)
  const feedPosts = await syncFeedPosts();
  const feedData = {
    generatedAt: new Date().toISOString(),
    repoUrl: 'https://github.com/jrucs/jrucs-feed',
    wowUrl: 'https://wideopenweb.github.io/feed/index.html?owner=jrucs&repo=jrucs-feed',
    posts: feedPosts,
  };
  fs.writeFileSync(
    path.join(SRC_GENERATED_DIR, 'feed.json'),
    JSON.stringify(feedData, null, 2)
  );

  console.log(
    `Synced ${cards.length} cards (${alchemyCards.length} Alchemy, ${megafaunaCards.length} Megafauna, ${godsCards.length} Gods, ${camelotCards.length} Camelot, ${arabianNightsCards.length} Arabian Nights, ${romeCards.length} Rome, ${hellasCards.length} Hellas), ${feedPosts.length} feed posts, and docs.`
  );
}

async function syncFeedPosts() {
  const repoDir = path.join(CACHE_REPOS, 'jrucs-feed');
  const postsRoot = path.join(repoDir, 'posts');
  if (!fs.existsSync(postsRoot)) return [];

  fs.mkdirSync(PUBLIC_FEED_DIR, { recursive: true });
  const entries = fs.readdirSync(postsRoot, { withFileTypes: true }).filter((d) => d.isDirectory());
  const usedSlugs = new Set();
  const results = [];

  for (const dir of entries) {
    const folderName = dir.name;
    const postDir = path.join(postsRoot, folderName);
    const dirFiles = fs.readdirSync(postDir);
    const readmeName = dirFiles.find((f) => /^readme(\.(md|markdown))?$/i.test(f));
    if (!readmeName) continue;

    const rawMd = fs.readFileSync(path.join(postDir, readmeName), 'utf8');

    // Parse date from <!-- date: ISO -->, fallback to YYMMDD prefix, fallback to git log
    let dateIso = null;
    const dateComment = rawMd.match(/<!--\s*date:\s*([^\s>]+)\s*-->/i);
    if (dateComment) {
      dateIso = dateComment[1];
    } else {
      const prefix = folderName.match(/^(\d{2})(\d{2})(\d{2})\b/);
      if (prefix) {
        dateIso = `20${prefix[1]}-${prefix[2]}-${prefix[3]}T12:00:00Z`;
      } else {
        try {
          dateIso = execFileSync(
            'git',
            ['log', '-1', '--format=%cI', '--', path.join('posts', folderName)],
            { cwd: repoDir, encoding: 'utf8' }
          ).trim();
        } catch {
          dateIso = new Date().toISOString();
        }
      }
    }

    // Strip date comment
    let md = rawMd.replace(/<!--\s*date:[\s\S]*?-->\s*/i, '').trim();

    // Extract title from leading # Heading or folder name
    let title = folderName.replace(/^\d{6}\s*-\s*/, '').trim();
    const h1Match = md.match(/^#\s+(.+?)\s*(?:\r?\n|$)/);
    if (h1Match) {
      title = h1Match[1].trim();
      md = md.slice(h1Match[0].length).trim();
    }

    // Build URL-safe unique slug
    let baseSlug = folderName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!baseSlug) baseSlug = 'post';
    let slug = baseSlug;
    let n = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${n++}`;
    }
    usedSlugs.add(slug);

    // Process local images in the post folder into optimized WebP files
    const outPostDir = path.join(PUBLIC_FEED_DIR, slug);
    const imgFiles = dirFiles
      .filter((f) => /\.(png|jpe?g|webp|gif)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    const imageMap = new Map();
    const imageUrls = [];

    if (imgFiles.length > 0) {
      fs.mkdirSync(outPostDir, { recursive: true });
      for (const imgFile of imgFiles) {
        const srcImg = path.join(postDir, imgFile);
        const outName = `${path.parse(imgFile).name}.webp`;
        const destImg = path.join(outPostDir, outName);
        if (FORCE_IMAGES || !fs.existsSync(destImg)) {
          try {
            await sharp(srcImg)
              .rotate()
              .resize({ width: 1400, withoutEnlargement: true })
              .webp({ quality: 84 })
              .toFile(destImg);
          } catch {
            fs.copyFileSync(srcImg, path.join(outPostDir, imgFile));
            const fallbackUrl = `/generated/feed/${slug}/${encodeURIComponent(imgFile)}`;
            imageMap.set(imgFile, fallbackUrl);
            imageUrls.push(fallbackUrl);
            continue;
          }
        }
        const webUrl = `/generated/feed/${slug}/${encodeURIComponent(outName)}`;
        imageMap.set(imgFile, webUrl);
        imageUrls.push(webUrl);
      }
    }

    // Rewrite relative image links in markdown and strip standalone image lines (we render gallery separately)
    const bodyLines = [];
    for (const line of md.split(/\r?\n/)) {
      const standaloneImg = line.trim().match(/^!\[[^\]]*\]\(([^)]+)\)$/);
      if (standaloneImg) {
        const ref = decodeURIComponent(standaloneImg[1].trim()).replace(/^\.\//, '');
        if (imageMap.has(ref)) continue; // rendered cleanly in the post's media grid
      }
      bodyLines.push(
        line.replace(/!\[([^\]]*)\]\((?!https?:\/\/|\/)([^)]+)\)/g, (m, alt, ref) => {
          const clean = decodeURIComponent(ref.trim()).replace(/^\.\//, '');
          const mapped = imageMap.get(clean);
          return mapped ? `![${alt}](${mapped})` : m;
        })
      );
    }
    const bodyMarkdown = bodyLines.join('\n').trim();

    // Plain-text excerpt for previews & OG meta
    const excerpt = bodyMarkdown
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`>#]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 220);

    results.push({
      slug,
      folderName,
      title,
      date: dateIso,
      bodyMarkdown,
      excerpt,
      images: imageUrls,
      githubUrl: `https://github.com/jrucs/jrucs-feed/tree/main/posts/${encodeGithubPath(folderName)}`,
    });
  }

  results.sort((a, b) => b.date.localeCompare(a.date));
  return results;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
