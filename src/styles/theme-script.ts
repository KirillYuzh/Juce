import { THEMES, type ThemeName } from './themes';

export interface ThemeInitScriptOptions {
  storageKey?: string;
  defaultTheme?: ThemeName;
}

// Список имён тем впекается в строку целиком: скрипт выполняется до приложения
// и не может импортировать THEMES.
const NAMES = JSON.stringify(THEMES.map((theme) => theme.value));

/**
 * Возвращает блокирующий inline-скрипт для `<head>`: до первой отрисовки
 * ставит `data-theme` на `<html>` из localStorage либо из `defaultTheme`.
 * Значения попадают в строку только через `JSON.stringify`.
 */
function scriptString(value: string): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function themeInitScript(options: ThemeInitScriptOptions = {}): string {
  const storageKey = scriptString(options.storageKey ?? '');
  const requested = options.defaultTheme;
  const defaultTheme: ThemeName =
    requested && THEMES.some((theme) => theme.value === requested) ? requested : 'light';
  const fallback = scriptString(defaultTheme);

  return `(function(){var names=${NAMES};var key=${storageKey};var fallback=${fallback};var theme=null;try{if(key)theme=localStorage.getItem(key);}catch(error){theme=null;}if(typeof theme!=='string'||names.indexOf(theme)===-1){theme=fallback;}document.documentElement.dataset.theme=theme;})();`;
}
