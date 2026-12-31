'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useStoredValue } from '@/hooks/useStoredValue';
import { GAMES, gameText } from '@/lib/games/registry';
import {
  clearAllData,
  currentStreak,
  dayKey,
  getActivity,
  getCharStats,
  getDailyGoalMinutes,
  getGameBests,
  getHistory,
  GOAL_OPTIONS,
  longestStreak,
  setDailyGoalMinutes,
  weakestChars,
  type Activity,
  type CharStats,
  type GameBest,
} from '@/lib/storage';
import { difficultyLabel, languageLabel, modeLabel } from '@/lib/typing/labels';
import type { HistoryEntry, Language } from '@/lib/typing/types';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { Icon } from '@/components/icons/Icon';
import { AchievementsSection } from '@/components/achievements/AchievementsSection';
import { InstallAppCard, ReminderCard } from '@/components/app/AppCards';
import { PageHeader } from '@/components/layout/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { KeyHeatmap } from './KeyHeatmap';
import { useT } from '@/hooks/useT';
import type { Locale, MessageKey } from '@/lib/i18n/messages';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    loc: 'am',
    seconds: (n: number) => `${n} ሰከንድ`,
    hm: (h: number, m: number) => `${h}ሰዓት ${m}ደ`,
    minutes: (n: number) => `${n} ደቂቃ`,
    trendEmpty: 'ቢያንስ ሁለት ፈተናዎችን ሲያጠናቅቁ የእድገት መስመርዎ እዚህ ይታያል።',
    legendTest: '● እያንዳንዱ ፈተና (WPM)',
    legendAvg: '━ የ10 ፈተናዎች አማካይ',
    legendAcc: '┄ ትክክለኛነት %',
    less: 'ያነሰ',
    more: 'የበዛ',
    weakEmpty: (lang: string) => `ገና በቂ መረጃ የለም። በ${lang} ጥቂት ፈተናዎችን ሲወስዱ እዚህ ይታያል።`,
    mistakesOf: (m: number, a: number) => `${m} ስህተት ከ${a}`,
    tracked: (n: number) => `${n} ፊደላት ተመዝግበዋል። መቶኛው ፊደሉን ምን ያህል ጊዜ እንደተሳሳቱበት ያሳያል።`,
    practise: 'እነዚህን ፊደላት ተለማመድ',
    confirmClear: 'ሁሉንም ታሪክዎን፣ ፊደላት መረጃዎን እና የጨዋታ ውጤቶችዎን መሰረዝ እርግጠኛ ነዎት? ይህ ሊመለስ አይችልም።',
    streak: 'ተከታታይ ቀናት',
    longest: (n: number) => `ረጅሙ: ${n}`,
    bestWpm: 'ምርጥ ፍጥነት (WPM)',
    avg10: 'የመጨረሻ 10 ፈተናዎች አማካይ',
    vsPrev: 'ከበፊቶቹ 10',
    tests: 'የተጠናቀቁ ፈተናዎች',
    total: (d: string) => `በአጠቃላይ ${d}`,
    goalTitle: 'የዛሬ ግብ',
    goalDone: 'ዛሬ ግብዎን አሳክተዋል!',
    goalLabel: 'ዕለታዊ ግብ (ደቂቃ):',
    empty: 'ገና ምንም ውጤት የለም። የመጀመሪያ ፈተናዎን ይውሰዱ፤ እድገትዎ እዚህ ይታያል።',
    takeTest: 'ፈተና ውሰድ',
    daily: 'ዕለታዊ ፈተና',
    trendTitle: 'ፍጥነትና ትክክለኛነት በጊዜ ሂደት',
    activityTitle: 'የልምምድ ቀናት (16 ሳምንታት)',
    weakTitle: 'የሚያስቸግሩ ፊደላት',
    recordsTitle: 'የግል ክብረ ወሰኖች',
    gamesTitle: 'የጨዋታ ምርጥ ውጤቶች',
    recentTitle: 'የቅርብ ጊዜ ፈተናዎች',
    accuracy: 'ትክክለኛነት',
    test: 'ፈተና',
    date: 'ቀን',
    clear: 'ታሪክ አጽዳ',
  },
  {
    loc: 'en',
    seconds: (n: number) => `${n} sec`,
    hm: (h: number, m: number) => `${h}h ${m}m`,
    minutes: (n: number) => `${n} min`,
    trendEmpty: 'Your progress line shows here once you finish at least two tests.',
    legendTest: '● Each test (WPM)',
    legendAvg: '━ Average of 10 tests',
    legendAcc: '┄ Accuracy %',
    less: 'Less',
    more: 'More',
    weakEmpty: (lang: string) => `Not enough data yet. It shows here after a few tests in ${lang}.`,
    mistakesOf: (m: number, a: number) => `${m} mistakes of ${a}`,
    tracked: (n: number) => `${n} letters tracked. The percentage shows how often you got the letter wrong.`,
    practise: 'Practise these letters',
    confirmClear: 'Delete all your history, letter data and game scores? This cannot be undone.',
    streak: 'Day streak',
    longest: (n: number) => `Longest: ${n}`,
    bestWpm: 'Best speed (WPM)',
    avg10: 'Average of last 10 tests',
    vsPrev: 'vs the 10 before',
    tests: 'Tests completed',
    total: (d: string) => `${d} in total`,
    goalTitle: 'Today\'s goal',
    goalDone: 'You reached your goal today!',
    goalLabel: 'Daily goal (minutes):',
    empty: 'No results yet. Take your first test and your progress shows here.',
    takeTest: 'Take a test',
    daily: 'Daily challenge',
    trendTitle: 'Speed and accuracy over time',
    activityTitle: 'Practice days (16 weeks)',
    weakTitle: 'Problem letters',
    recordsTitle: 'Personal bests',
    gamesTitle: 'Best game scores',
    recentTitle: 'Recent tests',
    accuracy: 'Accuracy',
    test: 'Test',
    date: 'Date',
    clear: 'Clear history',
  },
);


type ProgressTab = 'overview' | 'letters' | 'records' | 'badges';
const PROGRESS_TABS: { id: ProgressTab; label: string }[] = [
  { id: 'overview', label: 'አጠቃላይ' },
  { id: 'letters', label: 'የፊደል ካርታ' },
  { id: 'records', label: 'ክብረ ወሰኖችና ታሪክ' },
  { id: 'badges', label: 'ደረጃና ባጆች' },
];

export function describeTest(entry: HistoryEntry, locale: Locale = 'am'): string {
  const parts: string[] = [];
  if (entry.mode) parts.push(modeLabel(locale, entry.mode));
  if (entry.mode === 'time' && entry.length) parts.push(`${entry.length}${locale === 'en' ? 's' : 'ሰ'}`);
  if (entry.mode === 'words' && entry.length) parts.push(String(entry.length));
  if (entry.difficulty && entry.mode !== 'zen') parts.push(difficultyLabel(locale, entry.difficulty));
  if (entry.language) parts.push(languageLabel(entry.language, locale));
  return parts.join(' · ') || '—';
}

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDuration(seconds: number, T: (typeof TEXT)['am']): string {
  if (seconds < 60) return T.seconds(Math.round(seconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h > 0 ? T.hm(h, m) : T.minutes(m);
}

function Card({ title, children, className = '' }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`panel ${className}`}>
      {title && <h2 className="mb-3 font-semibold text-main">{title}</h2>}
      {children}
    </section>
  );
}

function Big({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="panel text-center">
      <div className="text-3xl font-semibold tabular-nums text-main">{value}</div>
      <div className="mt-1 text-xs text-sub sm:text-sm">{label}</div>
      {sub && <div className="mt-1 text-xs text-sub">{sub}</div>}
    </div>
  );
}

/** Moving average over the last `size` values. */
export function movingAverage(values: number[], size = 10): number[] {
  return values.map((_, i) => {
    const window = values.slice(Math.max(0, i - size + 1), i + 1);
    return window.reduce((a, b) => a + b, 0) / window.length;
  });
}

function TrendChart({ history }: { history: HistoryEntry[] }) {
  const T = useText(TEXT);
  const data = history.slice(-60);
  if (data.length < 2) return <p className="text-sm text-sub">{T.trendEmpty}</p>;
  const W = 600;
  const H = 180;
  const pad = { l: 32, r: 8, t: 8, b: 18 };
  const wpm = data.map((d) => d.wpm);
  const avg = movingAverage(wpm);
  const max = Math.max(10, ...wpm);
  const yMax = Math.ceil(max / 10) * 10;
  const x = (i: number) => pad.l + (i / (data.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / yMax) * (H - pad.t - pad.b);
  const yAcc = (v: number) => pad.t + (1 - v / 100) * (H - pad.t - pad.b);
  const line = (values: number[], fy: (v: number) => number) =>
    values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${fy(v).toFixed(1)}`).join(' ');
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="WPM and accuracy over your recent tests">
        {[0, yMax / 2, yMax].map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="stroke-sub-alt" />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="fill-sub text-[11px]">
              {t}
            </text>
          </g>
        ))}
        <path d={line(data.map((d) => d.accuracy), yAcc)} fill="none" className="stroke-sub" strokeWidth={1} strokeDasharray="4 3" />
        {data.map((d, i) => (
          <circle key={d.id} cx={x(i)} cy={y(d.wpm)} r={2.5} className="fill-main" opacity={0.45}>
            <title>{`${d.wpm} WPM · ${Math.round(d.accuracy)}% · ${formatDate(d.timestamp)}`}</title>
          </circle>
        ))}
        <path d={line(avg, y)} fill="none" className="stroke-main" strokeWidth={2.5} strokeLinejoin="round" />
      </svg>
      <figcaption className="mt-1 flex flex-wrap justify-center gap-4 text-xs text-sub">
        <span>{T.legendTest}</span>
        <span>{T.legendAvg}</span>
        <span>{T.legendAcc}</span>
      </figcaption>
    </figure>
  );
}

/** The last 16 weeks, one square per day, darker for more practice. */
function ActivityGrid({ activity }: { activity: Activity }) {
  const T = useText(TEXT);
  const weeks = 16;
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  // Start on the Sunday of the first week so each column is one week.
  const start = new Date(todayStart);
  start.setDate(start.getDate() - (weeks - 1) * 7 - start.getDay());
  const columns: { key: string; seconds: number }[][] = [];
  for (const d = new Date(start); d <= todayStart; d.setDate(d.getDate() + 1)) {
    if (d.getDay() === 0) columns.push([]);
    const key = dayKey(d);
    columns[columns.length - 1].push({ key, seconds: activity[key] ?? 0 });
  }
  const level = (s: number) => (s === 0 ? 0 : s < 120 ? 1 : s < 300 ? 2 : s < 900 ? 3 : 4);
  const shades = ['bg-sub-alt', 'bg-main/30', 'bg-main/55', 'bg-main/80', 'bg-main'];
  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1" role="img" aria-label="Practice activity for the last 16 weeks">
        {columns.map((col) => (
          <div key={col[0].key} className="flex flex-col gap-1">
            {col.map((d) => (
              <div key={d.key} className={`h-3 w-3 rounded-sm ${shades[level(d.seconds)]}`} title={`${d.key}: ${T.minutes(Math.round(d.seconds / 60))}`} />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-1 text-xs text-sub">
        {T.less} {shades.map((c) => <span key={c} className={`inline-block h-3 w-3 rounded-sm ${c}`} />)} {T.more}
      </div>
    </div>
  );
}

function bestsByKind(history: HistoryEntry[]) {
  const map = new Map<string, HistoryEntry>();
  for (const h of history) {
    if (!h.mode) continue;
    const key = `${h.mode}|${h.length ?? ''}|${h.language ?? 'amharic'}`;
    const current = map.get(key);
    if (!current || h.wpm > current.wpm) map.set(key, h);
  }
  return [...map.values()].sort((a, b) => b.wpm - a.wpm);
}

function WeakLetters({ stats, language }: { stats: CharStats; language: Language }) {
  const T = useText(TEXT);
  const weak = weakestChars(stats, 12);
  const tracked = Object.keys(stats).length;
  if (weak.length === 0) {
    return <p className="text-sm text-sub">{T.weakEmpty(languageLabel(language))}</p>;
  }
  return (
    <div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {weak.map((w) => (
          <div key={w.char} className="rounded-lg bg-bg/60 p-2 text-center" title={T.mistakesOf(w.mistakes, w.attempts)}>
            <div className="amharic-text text-2xl text-text">{w.char}</div>
            <div className="text-xs font-medium text-error">{Math.round(w.errorRate * 100)}%</div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-sub">{T.tracked(tracked)}</p>
      <Link href="/practice" className="btn-primary mt-4">
        {T.practise}
      </Link>
    </div>
  );
}

export function ProgressDashboard() {
  const T = useText(TEXT);
  const { t: tProgress } = useT();
  const history = useStoredValue(getHistory, [] as HistoryEntry[]);
  const activity = useStoredValue(getActivity, {} as Activity);
  const goal = useStoredValue(getDailyGoalMinutes, 10);
  const games = useStoredValue(getGameBests, {} as Record<string, GameBest>);
  const amharicStats = useStoredValue(() => getCharStats('amharic'), {} as CharStats);
  const englishStats = useStoredValue(() => getCharStats('english'), {} as CharStats);
  const [letterLanguage, setLetterLanguage] = useState<Language>('amharic');
  const [tab, setTab] = useState<ProgressTab>('overview');

  // Links such as /progress#achievements open the matching tab.
  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash.slice(1);
      if (hash === 'achievements' || hash === 'badges') setTab('badges');
      else if (hash === 'records') setTab('records');
      else if (hash === 'letters') setTab('letters');
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);
  const chooseTab = (next: ProgressTab) => {
    setTab(next);
    window.history.replaceState(null, '', next === 'overview' ? window.location.pathname : `#${next === 'badges' ? 'achievements' : next}`);
  };

  const summary = useMemo(() => {
    const totalSeconds = Object.values(activity).reduce((a, b) => a + b, 0);
    const recent = history.slice(-10);
    const previous = history.slice(-20, -10);
    const avg = (list: HistoryEntry[]) => (list.length ? list.reduce((s, h) => s + h.wpm, 0) / list.length : 0);
    return {
      totalSeconds,
      todaySeconds: activity[dayKey()] ?? 0,
      streak: currentStreak(activity),
      longest: longestStreak(activity),
      bestWpm: history.length ? Math.max(...history.map((h) => h.wpm)) : 0,
      avgRecent: Math.round(avg(recent)),
      change: previous.length >= 5 ? Math.round(avg(recent) - avg(previous)) : null,
    };
  }, [history, activity]);

  const goalProgress = Math.min(1, summary.todaySeconds / (goal * 60));
  const hasAnything = history.length > 0 || Object.keys(activity).length > 0;

  const handleClear = () => {
    if (window.confirm(T.confirmClear)) clearAllData();
  };

  return (
    <div className="page page-gutter space-y-6">
      <PageHeader icon="trend" titleKey="page.progress" subtitleKey="page.progressSub" />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Big
          label={T.streak}
          value={
            <span className="inline-flex items-center gap-1.5">
              <Icon name="flame" size={26} motion={summary.streak > 0 ? 'enter loop' : 'enter'} />
              {summary.streak}
            </span>
          }
          sub={T.longest(summary.longest)}
        />
        <Big label={T.bestWpm} value={summary.bestWpm} />
        <Big
          label={T.avg10}
          value={summary.avgRecent}
          sub={
            summary.change === null ? undefined : summary.change >= 0 ? (
              <span className="text-success">▲ {summary.change} {T.vsPrev}</span>
            ) : (
              <span className="text-error">▼ {Math.abs(summary.change)} {T.vsPrev}</span>
            )
          }
        />
        <Big label={T.tests} value={history.length} sub={T.total(formatDuration(summary.totalSeconds, T))} />
      </div>


      <ReminderCard />


      <Tabs tabs={PROGRESS_TABS.map((x) => ({ id: x.id, label: tProgress(`progress.tab${x.id[0].toUpperCase()}${x.id.slice(1)}` as MessageKey) }))} value={tab} onChange={chooseTab} label="Progress" />

      {tab === 'overview' && (
        <div className="space-y-6" role="tabpanel">
      <Card title={T.goalTitle}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-48 flex-1">
            <div className="h-3 overflow-hidden rounded-full bg-bg/60" aria-label={`Daily goal ${Math.round(goalProgress * 100)}%`}>
              <div className="h-full rounded-full bg-main transition-all" style={{ width: `${goalProgress * 100}%` }} />
            </div>
            <p className="mt-2 text-sm text-text">
              {Math.floor(summary.todaySeconds / 60)} / {T.minutes(goal)}
              {goalProgress >= 1 && (
                <span className="ml-2 inline-flex items-center gap-1 text-main">
                  <Icon name="target" size={15} motion="enter loop" /> {T.goalDone}
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-sub">{T.goalLabel}</span>
            <OptionGroup label="Daily goal in minutes" options={GOAL_OPTIONS} value={goal as (typeof GOAL_OPTIONS)[number]} onChange={setDailyGoalMinutes} />
          </div>
        </div>
      </Card>
      <InstallAppCard />
          {!hasAnything ? (
        <Card>
          <div className="py-6 text-center">
            <p className="text-text">{T.empty}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link href="/" className="btn-primary">
                {T.takeTest}
              </Link>
              <Link href="/daily" className="btn-secondary">
                {T.daily}
              </Link>
            </div>
          </div>
        </Card>
          ) : (
            <>
          <Card title={T.trendTitle}>
            <TrendChart history={history} />
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card title={T.activityTitle}>
              <ActivityGrid activity={activity} />
            </Card>
            <Card title={T.weakTitle}>
              <div className="mb-3">
                <OptionGroup
                  label="Language"
                  options={['amharic', 'english'] as Language[]}
                  value={letterLanguage}
                  onChange={setLetterLanguage}
                  format={(l) => languageLabel(l)}
                />
              </div>
              <WeakLetters stats={letterLanguage === 'amharic' ? amharicStats : englishStats} language={letterLanguage} />
            </Card>
          </div>

            </>
          )}
        </div>
      )}

      {tab === 'letters' && (
        <div role="tabpanel">
          <KeyHeatmap amharic={amharicStats} english={englishStats} />
        </div>
      )}

      {tab === 'records' && (
        <div className="space-y-6" role="tabpanel">
          {!hasAnything ? (
        <Card>
          <div className="py-6 text-center">
            <p className="text-text">{T.empty}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link href="/" className="btn-primary">
                {T.takeTest}
              </Link>
              <Link href="/daily" className="btn-secondary">
                {T.daily}
              </Link>
            </div>
          </div>
        </Card>
          ) : (
            <>
          <div className="grid gap-6 md:grid-cols-2">
            <Card title={T.recordsTitle}>
              <ul className="divide-y divide-sub-alt text-sm">
                {bestsByKind(history)
                  .slice(0, 10)
                  .map((h) => (
                    <li key={h.id} className="flex items-center justify-between gap-2 py-2">
                      <span className="text-sub">{describeTest(h, T.loc as Locale)}</span>
                      <span className="whitespace-nowrap tabular-nums">
                        <span className="font-semibold text-main">{h.wpm}</span> WPM · {Math.round(h.accuracy)}%
                      </span>
                    </li>
                  ))}
              </ul>
            </Card>
            <Card title={T.gamesTitle}>
              <ul className="divide-y divide-sub-alt text-sm">
                {GAMES.map((g) => {
                  const best = games[g.id];
                  return (
                    <li key={g.id} className="flex items-center justify-between py-2">
                      <Link href={`/games/${g.id}`} className="icon-trigger inline-flex items-center gap-2 text-text hover:text-main">
                        <Icon name={g.icon} size={18} motion="hover" className="text-main" /> {gameText(g, T.loc as Locale).title}
                      </Link>
                      <span className="tabular-nums text-sub">
                        {best ? (
                          <>
                            <span className="font-semibold text-main">{best.score}</span>
                            {g.id === 'car-race' ? ' WPM' : ''} · {best.plays}×
                          </>
                        ) : (
                          '—'
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>

          <Card title={T.recentTitle}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-sm">
                <thead>
                  <tr className="border-b border-sub-alt text-left text-sub">
                    <th className="px-2 py-2 font-medium">WPM</th>
                    <th className="px-2 py-2 font-medium">{T.accuracy}</th>
                    <th className="px-2 py-2 font-medium">{T.test}</th>
                    <th className="px-2 py-2 font-medium">{T.date}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...history]
                    .reverse()
                    .slice(0, 15)
                    .map((h) => (
                      <tr key={h.id} className="border-b border-sub-alt/60 last:border-0">
                        <td className="px-2 py-2 font-semibold tabular-nums text-main">{h.wpm}</td>
                        <td className="px-2 py-2 tabular-nums">{Math.round(h.accuracy)}%</td>
                        <td className="px-2 py-2 text-sub">{describeTest(h, T.loc as Locale)}</td>
                        <td className="px-2 py-2 text-sub">{formatDate(h.timestamp)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="flex justify-center">
            <button type="button" onClick={handleClear} className="config-button text-error">
              {T.clear}
            </button>
          </div>
            </>
          )}
        </div>
      )}

      {tab === 'badges' && (
        <div role="tabpanel">
      <AchievementsSection />
        </div>
      )}
    </div>
  );
}
