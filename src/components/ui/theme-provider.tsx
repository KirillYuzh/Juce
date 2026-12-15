import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { THEMES, type ThemeName } from '../../styles/themes';
import { useControllableState } from '../../lib/use-controllable-state';

export interface ThemeProviderProps {
  theme?: ThemeName;
  defaultTheme?: ThemeName;
  onThemeChange?: (theme: ThemeName) => void;
  storageKey?: string;
  children: ReactNode;
}

export interface ThemeContextValue {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  themes: typeof THEMES;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isThemeName(value: string | null | undefined): value is ThemeName {
  return value != null && THEMES.some((theme) => theme.value === value);
}

function readStoredTheme(storageKey: string | undefined): ThemeName | undefined {
  if (!storageKey || typeof window === 'undefined') return undefined;

  try {
    const stored = window.localStorage.getItem(storageKey);
    return isThemeName(stored) ? stored : undefined;
  } catch {
    return undefined;
  }
}

function writeStoredTheme(storageKey: string | undefined, theme: ThemeName) {
  if (!storageKey || typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(storageKey, theme);
  } catch {
    /* Storage can be unavailable; the page theme still applies. */
  }
}

export function ThemeProvider({
  theme: controlledTheme,
  defaultTheme,
  onThemeChange,
  storageKey,
  children,
}: ThemeProviderProps) {
  const initialTheme: ThemeName = defaultTheme ?? 'light';
  const controlled = controlledTheme !== undefined;
  const syncingRef = useRef(false);
  const [theme, setTheme] = useControllableState<ThemeName>({
    value: controlledTheme,
    defaultValue: initialTheme,
    onChange: (next) => {
      if (syncingRef.current) return;
      onThemeChange?.(next);
    },
  });

  const syncedKey = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (controlled) return;
    if (syncedKey.current !== storageKey) {
      syncedKey.current = storageKey;
      const stored = readStoredTheme(storageKey);
      if (stored && stored !== theme) {
        syncingRef.current = true;
        setTheme(stored);
        syncingRef.current = false;
        return;
      }
    }
    writeStoredTheme(storageKey, theme);
  }, [controlled, storageKey, theme, setTheme]);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    const previous = root.dataset.theme;
    root.dataset.theme = theme;

    return () => {
      if (previous === undefined) {
        delete root.dataset.theme;
        return;
      }
      root.dataset.theme = previous;
    };
  }, [theme]);

  useEffect(() => {
    if (!storageKey || typeof window === 'undefined') return;

    const syncFromStorage = (event: StorageEvent) => {
      if (event.key !== storageKey || !isThemeName(event.newValue)) return;
      setTheme(event.newValue);
    };

    window.addEventListener('storage', syncFromStorage);
    return () => window.removeEventListener('storage', syncFromStorage);
  }, [storageKey, setTheme]);

  const value = useMemo(() => ({ theme, setTheme, themes: THEMES }), [theme, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);

  if (!value) {
    throw new Error('useTheme must be used inside a ThemeProvider');
  }

  return value;
}
