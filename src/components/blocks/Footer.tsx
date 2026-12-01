import styles from './Footer.module.css';
import type { ReactNode } from 'react';
import { footerSections, type FooterSection } from '../../data/footer';
import { Text } from '../ui/Typography';
import { cx } from '../../lib/cx';
import { linkProps } from '../../lib/link';

export interface FooterProps {
  sections?: FooterSection[];
  className?: string;
  brand?: string;
  email?: string;
  year?: number;
  legal?: ReactNode;
  copyright?: string;
}

export function Footer({
  sections = footerSections,
  className,
  brand = 'Джус',
  email = 'support@juce.edu',
  year = new Date().getFullYear(),
  legal,
  copyright,
}: FooterProps) {
  const contact = email ? linkProps(`mailto:${email}`) : undefined;

  return (
    <footer className={cx(styles.footer, className)}>
      <div className="tb-container">
        <div className={styles.grid}>
          {sections.map((section, sectionIndex) => (
            <div
              key={`${section.heading}-${sectionIndex}`}
              className={cx(
                styles.section,
                section.columns.length === 3 && styles.section3,
                section.columns.length === 2 && styles.section2,
                section.columns.length === 1 && styles.section1
              )}
            >
              <Text as="span" size="xs" tone="muted" className={styles.heading}>
                {section.heading}
              </Text>
              <div className={styles.sectionColumns}>
                {section.columns.map((column, columnIndex) => (
                  <div className={styles.column} key={`${section.heading}-${columnIndex}`}>
                    {column.map((group, groupIndex) => (
                      <div className={styles.group} key={`${group.title}-${groupIndex}`}>
                        <Text as="span" size="m" weight="medium">
                          {group.title}
                        </Text>
                        {group.links.map((link, linkIndex) => {
                          const title = typeof link === 'string' ? link : link.title;
                          const href = typeof link === 'string' ? undefined : link.href;
                          const anchor = href === undefined ? undefined : linkProps(href);
                          const key = `${href ?? '#'}-${title}-${linkIndex}`;
                          return anchor ? (
                            <a className={styles.link} key={key} {...anchor}>
                              {title}
                            </a>
                          ) : (
                            <span className={styles.link} key={key}>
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

        <div className={styles.bottom}>
          {email ? (
            <div className={styles.phoneBlock}>
              {contact ? (
                <a className={styles.phone} {...contact}>
                  {email}
                </a>
              ) : (
                <span className={styles.phone}>{email}</span>
              )}
              <Text as="span" size="s" tone="secondary">
                Ответим в течение рабочего дня
              </Text>
              <Text as="span" size="s" tone="secondary">
                Пн–Пт, 9:00–19:00
              </Text>
            </div>
          ) : null}
          <div className={styles.legal}>
            <Text size="xs" tone="muted">
              {legal ??
                `${brand} помогает разбирать код и задачи, но не принимает решений за разработчика. Проверяйте примеры и выкладки перед публикацией.`}
            </Text>
            <Text as="span" size="xs" tone="muted" className={styles.copyright}>
              {copyright ?? `© ${year}, ${brand}`}
            </Text>
          </div>
        </div>
      </div>
    </footer>
  );
}
