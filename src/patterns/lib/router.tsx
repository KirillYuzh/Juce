import type { AnchorHTMLAttributes, ReactNode } from 'react';

export type RouteParams = Record<string, string | number | undefined>;

export interface RouteInstance<P extends object = object> {
  readonly params?: P;
}

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to?: RouteInstance;
  params?: RouteParams;
  query?: Record<string, unknown>;
  children?: ReactNode;
}

export function Link({ to, params, query, href, ...rest }: LinkProps) {
  void to;
  void params;
  void query;
  return <a href={href ?? '#'} {...rest} />;
}
