const KIB = 1024;
const MIB = 1024 * 1024;

function oneDecimal(value: number): string {
  return String(Math.round(value * 10) / 10);
}

/** Размер файла для подписей и ошибок: `512 Б`, `2 КБ`, `1.4 МБ`. */
export function formatBytes(bytes: number): string {
  if (bytes >= MIB) return `${oneDecimal(bytes / MIB)} МБ`;
  if (bytes >= KIB) return `${Math.round(bytes / KIB)} КБ`;
  return `${bytes} Б`;
}
