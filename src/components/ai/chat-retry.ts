import type { ChatMessage } from './Chat';

export interface RetryPlan {
  messages: ChatMessage[];
}

export function planRetry(messages: ChatMessage[], id: string): RetryPlan | null {
  const index = messages.findIndex((message) => message.id === id);
  if (index === -1) return null;

  const history = messages.slice(0, index);
  const hasQuestion = history.some((message) => message.role === 'user' && message.content?.trim());
  if (!hasQuestion) return null;

  return { messages: history };
}
