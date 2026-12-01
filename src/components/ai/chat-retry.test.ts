import { describe, expect, it } from 'vitest';
import type { ChatMessage } from './Chat';
import { planRetry } from './chat-retry';

const messages: ChatMessage[] = [
  { id: 'greeting', role: 'assistant', content: 'Привет' },
  { id: 'ask', role: 'user', content: 'Почему утекает горутина?' },
  { id: 'broken', role: 'assistant', content: '', error: true },
];

describe('planRetry', () => {
  it('truncates the thread before the retried answer', () => {
    const plan = planRetry(messages, 'broken');
    expect(plan).toEqual({ messages: messages.slice(0, 2), message: messages[2] });
  });

  it('returns the nearest question and the retried message', () => {
    const plan = planRetry(messages, 'broken');
    expect(plan?.messages.at(-1)).toEqual({
      id: 'ask',
      role: 'user',
      content: 'Почему утекает горутина?',
    });
    expect(plan?.messages.map((message) => message.id)).toEqual(['greeting', 'ask']);
    expect(plan?.message.id).toBe('broken');
  });

  it('ends on the nearest user message and drops the errored answer', () => {
    const thread: ChatMessage[] = [
      { id: 'q1', role: 'user', content: 'Первый вопрос' },
      { id: 'a1', role: 'assistant', content: 'Ответ' },
      { id: 'q2', role: 'user', content: 'Второй вопрос' },
      { id: 'a2', role: 'assistant', content: '', error: true },
    ];
    expect(planRetry(thread, 'a2')?.messages.map((message) => message.id)).toEqual([
      'q1',
      'a1',
      'q2',
    ]);
  });

  it('truncates at the retried message, not just at the tail', () => {
    const thread: ChatMessage[] = [
      { id: 'q1', role: 'user', content: 'Первый вопрос' },
      { id: 'a1', role: 'assistant', content: '', error: true },
      { id: 'q2', role: 'user', content: 'Второй вопрос' },
      { id: 'a2', role: 'assistant', content: 'Ответ' },
    ];
    const plan = planRetry(thread, 'a1');
    expect(plan?.messages.map((message) => message.id)).toEqual(['q1']);
    expect(plan?.messages.at(-1)?.role).toBe('user');
  });

  it('drops everything after the target so the tail cannot survive a retry', () => {
    const thread: ChatMessage[] = [
      { id: 'q1', role: 'user', content: 'Первый вопрос' },
      { id: 'a1', role: 'assistant', content: 'Ответ' },
      { id: 'q2', role: 'user', content: 'Второй вопрос' },
      { id: 'a2', role: 'assistant', content: '', error: true },
      { id: 'q3', role: 'user', content: 'Третий вопрос' },
      { id: 'a3', role: 'assistant', content: 'Ответ' },
    ];
    const plan = planRetry(thread, 'a1');
    expect(plan?.messages).toEqual([thread[0]]);
    expect(plan?.message.id).toBe('a1');
  });

  it('returns null for an unknown id or a thread without a question', () => {
    expect(planRetry(messages, 'missing')).toBeNull();
    expect(planRetry([{ id: 'a', role: 'assistant', content: 'Один' }], 'a')).toBeNull();
  });
});
