interface CostPipsProps {
  cost: string;
}

const SYMBOL_CLASS: Record<string, string> = {
  '🜁': 'pip-air',
  '🜂': 'pip-fire',
  '🜄': 'pip-water',
  '🜃': 'pip-earth',
  '🌎': 'pip-earth',
  '✠': 'pip-air',
  '☾': 'pip-gnosis',
  '✦': 'pip-gnosis',
  '⚜': 'pip-grace',
  '⚔': 'pip-wrath',
  '۞': 'pip-air',
  '✹': 'pip-grace',
  '⎈': 'pip-water',
  '⚷': 'pip-fire',
  '◈': 'pip-gnosis',
  M: 'pip-gnosis',
};

export function CostPips({ cost }: CostPipsProps) {
  if (!cost) return null;

  const tokens: { label: string; cls: string }[] = [];
  const chars = Array.from(cost);
  let numBuf = '';

  const flushNum = () => {
    if (numBuf) {
      tokens.push({ label: numBuf, cls: 'pip-generic' });
      numBuf = '';
    }
  };

  for (const ch of chars) {
    if (/\d/.test(ch)) {
      numBuf += ch;
    } else if (/\s/.test(ch)) {
      flushNum();
    } else {
      flushNum();
      const cls = SYMBOL_CLASS[ch] || 'pip-generic';
      tokens.push({ label: ch, cls });
    }
  }
  flushNum();

  return (
    <span className="cost-pips" aria-label={`Cost ${cost}`}>
      {tokens.map((t, i) => (
        <span key={`${t.label}-${i}`} className={`cost-pip ${t.cls}`}>
          {t.label}
        </span>
      ))}
    </span>
  );
}
