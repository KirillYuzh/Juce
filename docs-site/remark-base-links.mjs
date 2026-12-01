// Абсолютные ссылки в тексте (`/ru/...`) не знают про base GitHub Pages.
// Плагин дописывает base к ним и к href/src внутри MDX-компонентов, чтобы
// локальная разработка оставалась на `/`, а сборка под подпапку — рабочей.
const isRootPath = (value) => value.startsWith('/') && !value.startsWith('//');

export default function remarkBaseLinks({ base = '/' } = {}) {
  const prefix = base === '/' ? '' : base.replace(/\/$/, '');
  if (prefix === '') return () => {};

  const rewrite = (value) =>
    isRootPath(value) && !value.startsWith(`${prefix}/`) ? `${prefix}${value}` : value;

  const walk = (node) => {
    if (node === null || typeof node !== 'object') return;

    if ((node.type === 'link' || node.type === 'definition') && typeof node.url === 'string') {
      node.url = rewrite(node.url);
    }

    if (Array.isArray(node.attributes)) {
      for (const attribute of node.attributes) {
        if (
          (attribute.name === 'href' || attribute.name === 'src') &&
          typeof attribute.value === 'string'
        ) {
          attribute.value = rewrite(attribute.value);
        }
      }
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) walk(child);
    }
  };

  return (tree) => walk(tree);
}
