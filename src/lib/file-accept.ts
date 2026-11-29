/**
 * Проверяет файл по значению `accept`: `image/*`, `.pdf`, MIME и списки через запятую.
 * Нативный input фильтрует диалог, но drop приходит мимо него — его надо проверять этим же предикатом.
 */
export function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return accept.split(',').some((raw) => {
    const token = raw.trim().toLowerCase();
    if (!token) return false;
    if (token.startsWith('.')) return name.endsWith(token);
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}
