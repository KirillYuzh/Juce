import type { ReactNode } from 'react';
import { TextLink } from '../ui/text-link';
import { DetailCard } from './detail-card';

export interface ServiceCardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  link: { label: string; href: string };
}

export function ServiceCard({ title, description, link, className, ...rest }: ServiceCardProps) {
  return (
    <DetailCard
      title={title}
      description={description}
      data-slot="service-card"
      className={className}
      {...rest}
    >
      <div className="mt-auto">
        <TextLink href={link.href}>{link.label}</TextLink>
      </div>
    </DetailCard>
  );
}
