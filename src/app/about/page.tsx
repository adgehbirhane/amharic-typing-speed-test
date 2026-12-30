import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'ስለ ፈተናው',
  description: 'How the Amharic typing test works, how speed and accuracy are calculated, and how to set up an Amharic keyboard.',
};

function Card({ id, title, subtitle, children }: { id?: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8 rounded-xl bg-sub-alt/40 p-6">
      <h2 className="text-lg font-semibold text-main">{title}</h2>
      {subtitle && <p className="text-sm text-sub">{subtitle}</p>}
      <div className="mt-3 space-y-3 leading-relaxed text-text">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-8">
      <div className="mb-4 text-center">
        <h1 className="text-2xl font-semibold text-main">የአማርኛ መተየብ ፍጥነት ፈተና</h1>
        <p className="text-sub">Amharic Typing Speed Test</p>
      </div>

      <Card title="ስለ ፈተናው" subtitle="About">
        <p>
          ይህ ለአማርኛ ቋንቋ ተብሎ የተዘጋጀ የመተየብ ፍጥነት ፈተና ነው። የመተየብ ፍጥነትዎን (በደቂቃ ስንት ቃል) እና ትክክለኛነትዎን
          ይለካል፣ በየቀኑ እንዲለማመዱም ይረዳዎታል።
        </p>
        <p className="text-sm text-sub">
          A typing speed test made for Amharic. It measures your words per minute and accuracy and helps you practise
          every day. English texts are included too.
        </p>
      </Card>

      <Card title="ውጤቱ እንዴት ይሰላል?" subtitle="How results are calculated">
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>
            <strong>WPM (Amharic):</strong> correctly typed words per minute. A word counts only when every fidel in it is
            right. One fidel is a whole syllable that usually takes two keystrokes, so the English rule of
            &quot;5 characters = 1 word&quot; would make Amharic typists look slower than they are.
          </li>
          <li>
            <strong>WPM (English):</strong> the standard used by Monkeytype and other typing sites: characters in correct
            words, including spaces, divided by 5, per minute.
          </li>
          <li>
            <strong>Raw:</strong> the same, but counting everything you typed, mistakes included.
          </li>
          <li>
            <strong>Accuracy:</strong> correct characters divided by correct characters plus mistakes. A character you got
            wrong still counts as a mistake after you go back and fix it.
          </li>
          <li>
            <strong>Consistency:</strong> how steady your speed was from second to second (100% is perfectly steady).
          </li>
          <li>
            While an Amharic input method is still building a syllable (for example ል before ሉ), that letter is shown in a
            different colour, not as a mistake.
          </li>
        </ul>
      </Card>

      <Card title="እንዴት ይጠቀሙ?" subtitle="How to use">
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          <li>
            Turn on an Amharic keyboard: on Windows add <em>Amharic</em> in Settings › Time &amp; language › Language; on
            macOS and iPhone add the Amharic keyboard; on Android use Gboard with Amharic. Keyman also works.
          </li>
          <li>Pick a mode: time, a number of words, a short quote, or zen (no timer).</li>
          <li>Start typing. The timer starts with your first keystroke.</li>
          <li>
            <kbd className="kbd">Tab</kbd> or <kbd className="kbd">Esc</kbd> starts a new test at any time.
          </li>
          <li>Focus on accuracy first; speed follows.</li>
        </ol>
      </Card>

      <Card id="privacy" title="ግላዊነት" subtitle="Privacy">
        <p className="text-sm">
          There are no accounts. Your results and settings are saved only in this browser (local storage) and are never sent
          to a server. Clearing your browser data, or &quot;clear history&quot; on the results page, deletes them.
        </p>
      </Card>

      <div className="pt-2 text-center">
        <Link href="/" className="btn-primary">
          የመተየብ ፈተና ጀምር
        </Link>
      </div>
    </div>
  );
}
