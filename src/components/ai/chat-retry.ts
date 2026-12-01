import type { ChatMessage } from './Chat';

export interface RetryPlan {
  messages: ChatMessage[];
  message: ChatMessage;
}

export function planRetry(messages: ChatMessage[], id: string): RetryPlan | null {
  const index = messages.findIndex((message) => message.id === id);
  if (index === -1) return null;

  const history = messages.slice(0, index);
  const message = messages[index];
  if (!message) return null;

  const hasQuestion = history.some((item) => item.role === 'user' && item.content?.trim());
  if (!hasQuestion) return null;

  return { messages: history, message };
}
