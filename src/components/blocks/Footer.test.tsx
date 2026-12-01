import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';
import type { FooterSection } from '../../data/footer';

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
});
