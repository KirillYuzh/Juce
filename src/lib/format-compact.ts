function trim(value: number): string {
  return String(Math.round(value * 10) / 10);
}

/** Компактная запись больших чисел: 1500 → «1.5k», 1 000 000 → «1M». */
export function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const abs = Math.abs(value);
  if (abs < 1000) return String(value);

  const thousands = Math.round(abs / 100) / 10;
  if (thousands >= 1000) return `${trim(value / 1_000_000)}M`;
  return `${trim(value / 1000)}k`;
}
