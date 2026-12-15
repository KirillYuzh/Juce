import type { ReactNode } from 'react';
import { footerSections, type FooterSection } from '../../data/footer';
import { Text } from '../ui/text';
import { cn } from '../../lib/cn';
import { linkProps } from '../../lib/link';
import { useLabels } from '../../lib/labels';

export interface FooterProps {
  sections?: FooterSection[];
  className?: string;
  brand?: string;
  email?: string;
  year?: number;
  legal?: ReactNode;
  copyright?: string;
}

const SECTION_SPAN: Record<number, string> = {
  1: 'col-span-1',
  2: 'col-span-2',
  3: 'col-span-3',
};

const FOOTER_ITEM_CLASS =
  'inline-block py-0.5 font-text text-s leading-5 font-normal text-muted-foreground';
const FOOTER_LINK_CLASS = 'transition-colors duration-fast hover:text-link';

function sectionColumnsClass(count: number): string {
  if (count === 3) return 'grid-cols-3 max-lg:grid-cols-2 max-[599px]:grid-cols-1';
  if (count === 2) return 'grid-cols-2 max-[599px]:grid-cols-1';
  return '';
}

export function Footer({
  sections = footerSections,
  className,
  brand,
  email = 'support@juce.edu',
  year = new Date().getFullYear(),
  legal,
  copyright,
}: FooterProps) {
  const labels = useLabels();
  const resolvedBrand = brand ?? labels.logo;
  const contact = email ? linkProps(`mailto:${email}`) : undefined;

  return (
    <footer
      data-slot="footer"
      className={cn(
        'mt-20 border-t border-border pt-16 pb-8 max-[599px]:mt-12 max-[599px]:pt-10',
        className
      )}
    >
      <div className="tb-container">
        <div
          data-slot="footer-grid"
          className="grid grid-cols-4 gap-x-8 gap-y-10 max-lg:grid-cols-2"
        >
          {sections.map((section, sectionIndex) => (
            <div
              key={`${section.heading}-${sectionIndex}`}
              data-slot="footer-section"
              data-columns={section.columns.length}
              className={cn(
                'flex min-w-0 flex-col gap-6 max-lg:col-span-2',
                SECTION_SPAN[section.columns.length]
              )}
            >
              <Text
                as="span"
                size="xs"
                tone="muted"
                className="tracking-wide uppercase"
                data-slot="footer-heading"
              >
                {section.heading}
              </Text>
              <div
                data-slot="footer-section-columns"
                className={cn('grid gap-x-8 gap-y-6', sectionColumnsClass(section.columns.length))}
              >
                {section.columns.map((column, columnIndex) => (
                  <div
                    data-slot="footer-column"
                    className="flex flex-col gap-6"
                    key={`${section.heading}-${columnIndex}`}
                  >
                    {column.map((group, groupIndex) => (
                      <div
                        data-slot="footer-group"
                        className="flex flex-col gap-1"
                        key={`${group.title}-${groupIndex}`}
                      >
                        <Text as="span" size="m" weight="medium">
                          {group.title}
                        </Text>
                        {group.links.map((link, linkIndex) => {
                          const title = typeof link === 'string' ? link : link.title;
                          const href = typeof link === 'string' ? undefined : link.href;
                          const anchor = href === undefined ? undefined : linkProps(href);
                          const key = `${href ?? '#'}-${title}-${linkIndex}`;
                          return anchor ? (
                            <a
                              data-slot="footer-link"
                              className={cn(FOOTER_ITEM_CLASS, FOOTER_LINK_CLASS)}
                              key={key}
                              {...anchor}
                            >
                              {title}
                            </a>
                          ) : (
                            <span data-slot="footer-text" className={FOOTER_ITEM_CLASS} key={key}>
                              {title}
                            </span>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div
          data-slot="footer-bottom"
          className="mt-14 flex flex-wrap items-end justify-between gap-6 border-t border-border pt-6 font-text text-s leading-5 text-muted-foreground"
        >
          {email ? (
            <div data-slot="footer-contact" className="flex flex-col gap-1">
              {contact ? (
                <a
                  data-slot="footer-email"
                  className="font-heading text-h3 leading-7 font-medium text-foreground"
                  {...contact}
                >
                  {email}
                </a>
              ) : (
                <span
                  data-slot="footer-email"
                  className="font-heading text-h3 leading-7 font-medium text-foreground"
                >
                  {email}
                </span>
              )}
              <Text as="span" size="s" tone="secondary">
                {labels.footerReply}
              </Text>
              <Text as="span" size="s" tone="secondary">
                {labels.footerHours}
              </Text>
            </div>
          ) : null}
          <div data-slot="footer-legal" className="flex max-w-[720px] flex-col gap-3">
            <Text size="xs" tone="muted">
              {legal ??
                labels.footerTagline(resolvedBrand)}
            </Text>
            <Text
              as="span"
              size="xs"
              tone="muted"
              className="flex flex-wrap items-center gap-x-4 gap-y-2"
              data-slot="footer-copyright"
            >
              {copyright ?? `© ${year}, ${resolvedBrand}`}
            </Text>
          </div>
        </div>
      </div>
    </footer>
  );
}
