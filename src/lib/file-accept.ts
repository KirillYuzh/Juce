/**
 * Проверяет файл по значению `accept`: любой тип (`*`/`*`), `image/*`, `.pdf`, MIME и списки через запятую.
 * Нативный input фильтрует диалог, но drop приходит мимо него — его надо проверять этим же предикатом.
 */
export function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return accept.split(',').some((raw) => {
    const token = raw.trim().toLowerCase();
    if (!token) return false;
    if (token === '*/*' || token === '*') return true;
    if (token.startsWith('.')) return name.endsWith(token);
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

export interface FilePartition {
  accepted: File[];
  oversized: File[];
  mistyped: File[];
}

/** Делит файлы на принятые, превысившие `maxSize` и не подходящие под `accept`. */
export function partitionFiles(files: File[], accept?: string, maxSize?: number): FilePartition {
  const partition: FilePartition = { accepted: [], oversized: [], mistyped: [] };
  for (const file of files) {
    if (maxSize !== undefined && file.size > maxSize) partition.oversized.push(file);
    else if (!matchesAccept(file, accept)) partition.mistyped.push(file);
    else partition.accepted.push(file);
  }
  return partition;
}
