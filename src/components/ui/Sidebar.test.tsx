import { act, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  Sidebar,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from './Sidebar';
import { LabelsProvider } from '../../lib/labels';

const cssSource = readFileSync(
  resolve(process.cwd(), 'src/components/ui/Sidebar.module.css'),
  'utf8'
);

function ruleBody(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const body = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(cssSource)?.[1];
  if (body === undefined) throw new Error(`нет правила «${selector}»`);
  return body;
}

function px(body: string, property: string): number {
  const value = new RegExp(`${property}:\\s*(-?\\d+)px`).exec(body)?.[1];
  if (value === undefined) throw new Error(`нет «${property}» в px: ${body}`);
  return Number(value);
}

beforeEach(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  vi.restoreAllMocks();
});

function CollapsedIconSidebar() {
  return (
    <SidebarProvider defaultOpen={false}>
      <Sidebar collapsible="icon">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton icon={<span />}>Профиль</SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </Sidebar>
    </SidebarProvider>
  );
}

function Demo() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarRail />
      </Sidebar>
      <SidebarTrigger />
    </SidebarProvider>
  );
}

describe('Sidebar в режиме collapsed + icon', () => {
  it('оставляет подпись кнопки в дереве доступности', () => {
    render(<CollapsedIconSidebar />);
    const aside = document.querySelector('aside');
    expect(aside?.getAttribute('data-state')).toBe('collapsed');
    expect(aside?.getAttribute('data-collapsible')).toBe('icon');

    expect(screen.getByRole('button', { name: 'Профиль' })).toBeTruthy();
  });

  it('прячет .menuLabel визуально, а не через display: none', () => {
    const rule = cssSource.match(
      /\.sidebar\[data-state='collapsed'\]\[data-collapsible='icon'\] \.menuLabel\s*\{([^}]*)\}/
    );
    const body = rule?.[1] ?? '';

    expect(rule).not.toBeNull();
    expect(body).not.toContain('display: none');
    for (const declaration of [
      'position: absolute',
      'width: 1px',
      'height: 1px',
      'margin: -1px',
      'padding: 0',
      'overflow: hidden',
      'clip-path: inset(50%)',
      'white-space: nowrap',
      'border: 0',
    ]) {
      expect(body).toContain(declaration);
    }
  });

  it('оставляет .groupLabel, .menuBadge и .menuAction скрытыми', () => {
    const rule = cssSource.match(
      /\.sidebar\[data-state='collapsed'\]\[data-collapsible='icon'\] \.groupLabel,\s*\.sidebar\[data-state='collapsed'\]\[data-collapsible='icon'\] \.menuBadge,\s*\.sidebar\[data-state='collapsed'\]\[data-collapsible='icon'\] \.menuAction\s*\{([^}]*)\}/
    );

    expect(rule?.[1]).toContain('display: none');
  });
});

describe('SidebarRail', () => {
  function Rail() {
    return (
      <SidebarProvider defaultOpen>
        <Sidebar collapsible="icon">
          <SidebarRail />
        </Sidebar>
      </SidebarProvider>
    );
  }

  it('меняет подпись и состояние при сворачивании', () => {
    render(<Rail />);

    const expanded = screen.getByRole('button', { name: 'Свернуть панель' });
    expect(expanded.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(expanded);

    const collapsed = screen.getByRole('button', { name: 'Развернуть панель' });
    expect(collapsed.getAttribute('aria-expanded')).toBe('false');
  });

  it('указывает на панель, которой управляет', () => {
    render(<Rail />);

    const rail = screen.getByRole('button', { name: 'Свернуть панель' });
    expect(rail.getAttribute('aria-controls')).toBe(document.querySelector('aside')?.id);
  });

  it('держит хитзону не уже 24px при видимых 10px', () => {
    const inset = -px(ruleBody('.rail::before'), 'left');
    expect(px(ruleBody('.rail'), 'width') + 2 * inset).toBeGreaterThanOrEqual(24);
  });
});

describe('Sidebar', () => {
  it('переключает панель по триггеру и меняет подпись rail', () => {
    render(<Demo />);
    const trigger = screen.getByRole('button', { name: 'Переключить панель' });
    const rail = screen.getByRole('button', { name: 'Свернуть панель' });

    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(trigger);

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(rail.getAttribute('aria-label')).toBe('Развернуть панель');
    expect(screen.queryByRole('button', { name: 'Свернуть панель' })).toBeNull();

    fireEvent.click(rail);

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(rail.getAttribute('aria-label')).toBe('Свернуть панель');
  });

  it('применяет два переключения в одном тике друг за другом', () => {
    render(<Demo />);
    const trigger = screen.getByRole('button', { name: 'Переключить панель' });

    act(() => {
      fireEvent.click(trigger);
      fireEvent.click(trigger);
    });

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('button', { name: 'Свернуть панель' })).toBeTruthy();
  });

  it('скрывает закрытую панель через inert и не дублирует это aria-hidden', () => {
    render(
      <SidebarProvider defaultOpen={false}>
        <Sidebar>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton>Профиль</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </Sidebar>
      </SidebarProvider>
    );
    const aside = document.querySelector('aside');

    expect(aside?.hasAttribute('inert')).toBe(true);
    expect(aside?.hasAttribute('aria-hidden')).toBe(false);
  });

  it('возвращает фокус на триггер при закрытии на десктопе', () => {
    render(<Demo />);
    const trigger = screen.getByRole('button', { name: 'Переключить панель' });
    const rail = screen.getByRole('button', { name: 'Свернуть панель' });

    rail.focus();
    fireEvent.click(trigger);

    expect(document.activeElement).toBe(trigger);
  });

  it('переключает панель по Ctrl+B, когда фокус на body', () => {
    render(<Demo />);
    const trigger = screen.getByRole('button', { name: 'Переключить панель' });

    fireEvent.keyDown(document.body, { key: 'b', ctrlKey: true });

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('не перехватывает Ctrl+B из поля ввода', () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <input aria-label="Поиск" />
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>
    );
    const trigger = screen.getByRole('button', { name: 'Переключить панель' });
    const input = screen.getByRole('textbox', { name: 'Поиск' });

    input.focus();
    fireEvent.keyDown(input, { key: 'b', ctrlKey: true });

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('берёт доступное имя панели из labels', () => {
    render(
      <LabelsProvider labels={{ sidebar: 'Navigation' }}>
        <SidebarProvider>
          <Sidebar>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton>Профиль</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </Sidebar>
        </SidebarProvider>
      </LabelsProvider>
    );

    expect(screen.getByRole('complementary', { name: 'Navigation' })).toBeTruthy();
  });

  it('красит активную подпись ссылочным токеном вместо акцентного', () => {
    for (const selector of [
      '.menuButton[data-active]',
      '.menuButton[data-active] .menuLabel',
      '.menuSubButton[data-active]',
      '.menuSubButton[data-active] .menuLabel',
    ]) {
      expect(ruleBody(selector)).toContain('color: var(--tb-text-link)');
    }
  });
});

describe('Sidebar в мобильном режиме', () => {
  function MobileSidebar() {
    return (
      <SidebarProvider>
        <Sidebar>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton>Профиль</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>Настройки</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>
    );
  }

  function stubMobile() {
    window.matchMedia = ((query: string) => ({
      matches: query === '(max-width: 767px)',
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  }

  function openDrawer() {
    stubMobile();
    render(<MobileSidebar />);
    fireEvent.click(screen.getByRole('button', { name: 'Переключить панель' }));
    return screen.getByRole('dialog', { name: 'Боковая панель' });
  }

  it('блокирует прокрутку, пока открыт drawer, и снимает после закрытия', () => {
    stubMobile();
    render(<MobileSidebar />);

    fireEvent.click(screen.getByRole('button', { name: 'Переключить панель' }));
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.click(screen.getByRole('button', { name: 'Переключить панель' }));
    expect(document.body.style.overflow).toBe('');
  });

  it('не держит закрытый drawer в дереве доступности', () => {
    stubMobile();
    render(<MobileSidebar />);

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.querySelector('aside')).toBeNull();
  });

  it('открывается нативным модальным <dialog>', () => {
    const drawer = openDrawer();

    expect(drawer.tagName).toBe('DIALOG');
    expect(drawer.hasAttribute('open')).toBe(true);
    expect(drawer.getAttribute('aria-modal')).toBe('true');
    expect(drawer.getAttribute('aria-labelledby')).toBeTruthy();
  });

  it('закрывается по Escape, который dialog отдаёт событием cancel', () => {
    const drawer = openDrawer();

    fireEvent(drawer, new Event('cancel', { cancelable: true }));

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('закрывается кликом по подложке и не закрывается кликом внутри панели', () => {
    const drawer = openDrawer();
    vi.spyOn(drawer, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      right: 280,
      bottom: 800,
      width: 280,
      height: 800,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    fireEvent.click(drawer, { clientX: 10, clientY: 10 });
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.click(drawer, { clientX: 500, clientY: 10 });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('не перехватывает Tab: фокус не перепрыгивает через концы панели', () => {
    openDrawer();
    const last = screen.getByRole('button', { name: 'Настройки' });
    last.focus();

    expect(fireEvent.keyDown(last, { key: 'Tab' })).toBe(true);
    expect(document.activeElement).toBe(last);
  });
});

describe('SidebarMenuButton и href', () => {
  it('рендерит безопасный href ссылкой', () => {
    render(
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton href="/docs">Документация</SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );

    expect(screen.getByRole('link', { name: 'Документация' }).getAttribute('href')).toBe('/docs');
  });

  it('не пропускает небезопасный href в <a>', () => {
    render(
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton href="javascript:alert(1)">Опасная</SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );

    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('button', { name: 'Опасная' }).hasAttribute('disabled')).toBe(true);
  });
});
