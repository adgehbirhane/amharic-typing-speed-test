import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { setOptions } from '@/lib/options';
import { PRIVACY, PrivacyContent } from './PrivacyContent';
import { TERMS, TermsContent } from './TermsContent';
import { Footer } from '@/components/Footer';
import sitemap from '@/app/sitemap';

describe('privacy and terms pages', () => {
  beforeEach(() => {
    window.localStorage.clear();
    setOptions({ locale: 'am' });
  });

  it('shows the privacy policy in the interface language and switches to English on the page', () => {
    render(<PrivacyContent />);
    expect(screen.getByRole('heading', { level: 1, name: 'የግላዊነት ፖሊሲ' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy Policy' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('privacy-page')).toHaveAttribute('lang', 'en');
    // What Google sign-in shares, the Limited Use statement, and how to delete.
    const text = screen.getByTestId('privacy-page').textContent ?? '';
    expect(text).toMatch(/email address/i);
    expect(text).toMatch(/profile photo/i);
    expect(text).toMatch(/Limited Use/);
    expect(text).toMatch(/Delete account/);
    expect(screen.getByRole('link', { name: 'Google API Services User Data Policy' })).toHaveAttribute(
      'href',
      'https://developers.google.com/terms/api-services-user-data-policy',
    );
  });

  it('has the same sections in both languages of each page', () => {
    for (const doc of [PRIVACY, TERMS]) {
      expect(doc.am.sections.map((s) => s.id)).toEqual(doc.en.sections.map((s) => s.id));
      for (const locale of ['am', 'en'] as const) {
        for (const s of doc[locale].sections) {
          for (const b of s.blocks) if (typeof b === 'object' && 'text' in b) expect(b.text).toContain('{link}');
        }
      }
    }
  });

  it('shows the terms with a contents list that links to each section', () => {
    setOptions({ locale: 'en' });
    render(<TermsContent />);
    expect(screen.getByRole('heading', { level: 1, name: 'Terms of Use' })).toBeInTheDocument();
    const contents = screen.getByRole('navigation', { name: 'Contents' });
    const first = contents.querySelector('a');
    expect(first?.getAttribute('href')).toBe(`#${TERMS.en.sections[0].id}`);
    expect(document.getElementById(TERMS.en.sections[0].id)).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy');
  });

  it('is linked from the footer and listed for search engines', () => {
    const { container } = render(<Footer />);
    expect(container.querySelector('a[href="/privacy"]')).not.toBeNull();
    expect(container.querySelector('a[href="/terms"]')).not.toBeNull();
    const urls = sitemap().map((e) => e.url);
    expect(urls).toContain('https://typing.belay.et/privacy');
    expect(urls).toContain('https://typing.belay.et/terms');
  });
});
