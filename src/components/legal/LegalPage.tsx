'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/layout/PageHeader';
import type { IconName } from '@/components/icons/Icon';
import { useOptions } from '@/hooks/useOptions';
import { CONTACT_EMAIL, LEGAL_UPDATED } from '@/lib/site';
import { BrandMark } from '@/components/BrandMark';

export type LegalLocale = 'am' | 'en';

/** A paragraph, a list, or a paragraph with a link in it ({link} marks where). */
export type LegalBlock = string | { list: string[] } | { text: string; link: { href: string; label: string } };

export interface LegalSection {
  id: string;
  title: string;
  blocks: LegalBlock[];
}

export interface LegalDocument {
  title: string;
  intro: string;
  sections: LegalSection[];
}

const REPO_ISSUES = 'https://github.com/adgehbirhane/amharic-typing-speed-test/issues';

const CHROME = {
  am: {
    updated: 'ለመጨረሻ ጊዜ የተሻሻለው',
    contents: 'ይዘት',
    language: 'የገጹ ቋንቋ',
    contact: 'ስለ ግላዊነት፣ ስለ መረጃዎ ወይም ስለ ደንቦቹ ጥያቄ ካለዎት ይጻፉልን፦',
    noEmail: 'ስለ ግላዊነት ወይም ስለ ደንቦቹ ጥያቄ ካለዎት በGitHub ገጻችን ላይ ይጻፉልን። የግል መረጃዎን እዚያ አይጻፉ፤ አካውንትዎን እና መረጃዎን ለማጥፋት የአካውንት ገጹን ይጠቀሙ።',
    github: 'የGitHub ገጽ',
    account: 'የአካውንት ገጽ',
    date: (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('am-ET', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }),
  },
  en: {
    updated: 'Last updated',
    contents: 'Contents',
    language: 'Page language',
    contact: 'If you have a question about privacy, your data or these terms, write to',
    noEmail:
      'If you have a question about privacy or these terms, write to us on our GitHub page. Please do not post personal details there; to delete your account and data, use the Account page.',
    github: 'GitHub page',
    account: 'Account page',
    date: (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }),
  },
} as const;

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === 'string') return <p>{block}</p>;
  if ('list' in block) {
    return (
      <ul className="list-disc space-y-1.5 pl-5">
        {block.list.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  const [before, after] = block.text.split('{link}');
  const internal = block.link.href.startsWith('/');
  return (
    <p>
      {before}
      {internal ? (
        <Link href={block.link.href} className="text-main underline underline-offset-2">
          {block.link.label}
        </Link>
      ) : (
        <a href={block.link.href} className="text-main underline underline-offset-2" target="_blank" rel="noopener noreferrer">
          {block.link.label}
        </a>
      )}
      {after}
    </p>
  );
}

/**
 * The privacy policy and the terms: one readable page each, in the person's interface language,
 * with a switch to read it in the other language. Nothing here needs an account.
 */
export function LegalPage({ icon, documents, testId }: { icon: IconName; documents: Record<LegalLocale, LegalDocument>; testId: string }) {
  const { locale } = useOptions();
  const [chosen, setChosen] = useState<LegalLocale | null>(null);
  const lang: LegalLocale = chosen ?? (locale === 'en' ? 'en' : 'am');
  const doc = documents[lang];
  const C = CHROME[lang];

  return (
    <div className="page page-gutter page-narrow" lang={lang} data-testid={testId}>
      <Link href="/" className="mb-5 inline-flex items-center gap-2.5 text-sm font-medium text-sub transition-colors hover:text-text">
        <BrandMark size={28} />
        <span>
          <span lang="am">አማርኛን እንጻፍ</span> · <span lang="en">Amharic Typing Test</span>
        </span>
      </Link>
      <PageHeader
        icon={icon}
        title={doc.title}
        subtitle={
          <>
            {C.updated}: <time dateTime={LEGAL_UPDATED}>{C.date(LEGAL_UPDATED)}</time>
          </>
        }
        actions={
          <div role="group" aria-label={C.language} className="segmented w-52">
            {(['am', 'en'] as const).map((l) => (
              <button key={l} type="button" lang={l} aria-pressed={lang === l} className={lang === l ? 'is-on' : ''} onClick={() => setChosen(l)}>
                {l === 'am' ? 'አማርኛ' : 'English'}
              </button>
            ))}
          </div>
        }
      />

      <p className="mb-6 leading-relaxed text-text">{doc.intro}</p>

      <nav aria-label={C.contents} className="panel mb-6">
        <h2 className="mb-2 text-sm font-semibold text-sub">{C.contents}</h2>
        <ol className="grid list-decimal gap-x-6 gap-y-1 pl-5 text-sm sm:grid-cols-2">
          {doc.sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="text-text hover:text-main">
                {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-8">
        {doc.sections.map((s, i) => (
          <section key={s.id} id={s.id} className="scroll-mt-8" aria-labelledby={`${s.id}-title`}>
            <h2 id={`${s.id}-title`} className="text-lg font-semibold text-text">
              <span className="mr-2 tabular-nums text-sub">{i + 1}.</span>
              {s.title}
            </h2>
            <div className="mt-2 space-y-3 text-[0.95rem] leading-relaxed text-text">
              {s.blocks.map((b, j) => (
                <Block key={j} block={b} />
              ))}
            </div>
          </section>
        ))}

        <section id="contact" className="panel scroll-mt-8" data-testid="legal-contact">
          {CONTACT_EMAIL ? (
            <p className="text-text">
              {C.contact}{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-main underline underline-offset-2">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          ) : (
            <p className="text-text">
              {C.noEmail}{' '}
              <a href={REPO_ISSUES} className="text-main underline underline-offset-2" target="_blank" rel="noopener noreferrer">
                {C.github}
              </a>{' '}
              ·{' '}
              <Link href="/account" className="text-main underline underline-offset-2">
                {C.account}
              </Link>
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
