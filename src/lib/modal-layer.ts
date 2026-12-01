let layers: HTMLElement[] = [];
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function registerModalLayer(element: HTMLElement): () => void {
  layers = [...layers, element];
  emit();
  return () => {
    layers = layers.filter((layer) => layer !== element);
    emit();
  };
}

export function subscribeModalLayer(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getModalLayer(): HTMLElement | null {
  const topmost = layers.filter(
    (layer) => !layers.some((other) => other !== layer && layer.contains(other))
  );
  return topmost[topmost.length - 1] ?? null;
}

export function getServerModalLayer(): null {
  return null;
}
