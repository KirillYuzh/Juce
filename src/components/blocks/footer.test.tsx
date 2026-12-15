import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from './footer';
import { footerSections, type FooterSection } from '../../data/footer';

const sections: FooterSection[] = [
  {
    heading: 'Раздел',
    columns: [
      [
        {
          title: 'Группа',
          links: [
            { title: 'Документация', href: '#/docs' },
            { title: 'Опасная', href: 'javascript:alert(1)' },
            'Без ссылки',
          ],
        },
      ],
    ],
  },
];

describe('Footer', () => {
  it('renders a safe relative href as a link', () => {
    render(<Footer sections={sections} />);

    const link = screen.getByRole('link', { name: 'Документация' });
    expect(link.getAttribute('href')).toBe('#/docs');
  });

  it('drops the anchor for an unsafe link href', () => {
    render(<Footer sections={sections} />);

    const text = screen.getByText('Опасная');
    expect(text.tagName).toBe('SPAN');
    expect(text.closest('a')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Опасная' })).toBeNull();
  });

  it('renders a link without href as text instead of a dead anchor', () => {
    render(<Footer sections={sections} />);

    const text = screen.getByText('Без ссылки');
    expect(text.closest('a')).toBeNull();
  });

  it('keeps the contact address as a mailto link', () => {
    render(<Footer sections={[]} email="support@juce.edu" />);

    const link = screen.getByRole('link', { name: 'support@juce.edu' });
    expect(link.getAttribute('href')).toBe('mailto:support@juce.edu');
  });

  it('spans every section over the declared grid columns', () => {
    const { container } = render(<Footer />);
    const rendered = Array.from(container.querySelectorAll('[data-slot="footer-section"]'));
    const grid = container.querySelector('[data-slot="footer-grid"]');

    expect(rendered).toHaveLength(footerSections.length);
    expect(grid?.classList.contains(`grid-cols-${footerSections.length}`)).toBe(true);
    rendered.forEach((section) => {
      expect(section.classList.contains('col-span-1')).toBe(true);
    });
  });

  it('renders an anchor only for a link with an href', () => {
    render(
      <Footer
        email=""
        sections={[
          {
            heading: 'Раздел',
            columns: [
              [
                {
                  title: 'Группа',
                  links: [{ title: 'Со ссылкой', href: '#/a' }, 'Без ссылки'],
                },
              ],
            ],
          },
        ]}
      />
    );

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute('href')).toBe('#/a');
    expect(screen.getByText('Без ссылки').tagName).toBe('SPAN');
    expect(screen.getByText('Без ссылки').getAttribute('data-slot')).toBe('footer-text');
  });
});
