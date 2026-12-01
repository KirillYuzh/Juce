const KIB = 1024;
const MIB = 1024 * 1024;

function oneDecimal(value: number): string {
  return String(Math.round(value * 10) / 10);
}

/** Размер файла для подписей и ошибок: `512 Б`, `2 КБ`, `1.4 МБ`. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Б';

  const whole = Math.round(bytes);
  if (whole < KIB) return `${whole} Б`;

  const kilobytes = Math.round(bytes / KIB);
  if (kilobytes < KIB) return `${kilobytes} КБ`;

  return `${oneDecimal(bytes / MIB)} МБ`;
}
