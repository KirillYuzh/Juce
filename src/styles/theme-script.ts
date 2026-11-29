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
export function themeInitScript(options: ThemeInitScriptOptions = {}): string {
  const storageKey = JSON.stringify(options.storageKey ?? '');
  const defaultTheme: ThemeName = options.defaultTheme ?? 'light';

  return `(function(){var names=${NAMES};var key=${storageKey};var fallback=${JSON.stringify(
    defaultTheme
  )};var theme=null;try{if(key)theme=localStorage.getItem(key);}catch(error){theme=null;}if(typeof theme!=='string'||names.indexOf(theme)===-1){theme=fallback;}document.documentElement.dataset.theme=theme;})();`;
}
