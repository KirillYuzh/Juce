import { cn } from '../../../../src/lib/cn';

export function cxClasses(first: string, active: boolean) {
  return cn(first, active && 'active');
}

export const card = cn('card', false, 'active');
