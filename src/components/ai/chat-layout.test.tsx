import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChatLayout, useChatLayout } from './chat-layout';

const openAttr = () => document.querySelector<HTMLElement>('[data-open]')?.dataset.open;

describe('ChatLayout', () => {
  it('keeps the last controlled open state after switching to uncontrolled', () => {
    const { rerender } = render(
      <ChatLayout sidebar={<span />} sidebarOpen defaultSidebarOpen={false}>
        main
      </ChatLayout>
    );
    expect(openAttr()).toBe('true');

    rerender(
      <ChatLayout sidebar={<span />} defaultSidebarOpen={false}>
        main
      </ChatLayout>
    );
    expect(openAttr()).toBe('true');
  });

  it('keeps the context value stable across renders with the same open state', () => {
    const seen: Array<ReturnType<typeof useChatLayout>> = [];

    function Probe() {
      seen.push(useChatLayout());
      return null;
    }

    const { rerender } = render(
      <ChatLayout sidebar={<Probe />} defaultSidebarOpen>
        main
      </ChatLayout>
    );
    rerender(
      <ChatLayout sidebar={<Probe />} defaultSidebarOpen className="extra">
        main
      </ChatLayout>
    );

    expect(seen.length).toBeGreaterThanOrEqual(2);
    expect(seen.at(-1)).toBe(seen.at(-2));
  });
});
