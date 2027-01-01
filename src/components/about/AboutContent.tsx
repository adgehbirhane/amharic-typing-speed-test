'use client';

import Link from 'next/link';
import React from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { useOptions } from '@/hooks/useOptions';

function Card({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="panel scroll-mt-8">
      <h2 className="text-lg font-semibold text-text">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-text">{children}</div>
    </section>
  );
}

function English() {
  return (
    <>
      <PageHeader icon="keyboard" title="Amharic Typing Speed Test" subtitle="How the test works, how results are worked out, and what is kept." />
      <Card title="About">
        <p>
          A typing speed test made for Amharic. It measures your words per minute and accuracy, and helps you practise every day with
          lessons, games, a daily challenge and live races. English texts are included too.
        </p>
      </Card>
      <Card title="How results are calculated">
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>
            <strong>WPM (Amharic):</strong> correctly typed words per minute. A word counts only when every fidel in it is right. One
            fidel is a whole syllable that usually takes two keystrokes, so the English rule of &quot;5 characters = 1 word&quot; would make
            Amharic typists look slower than they are.
          </li>
          <li>
            <strong>WPM (English):</strong> the standard used by other typing sites: characters in correct words, including spaces, divided
            by 5, per minute.
          </li>
          <li>
            <strong>Raw:</strong> the same, but counting everything you typed, mistakes included.
          </li>
          <li>
            <strong>Accuracy:</strong> correct characters divided by correct characters plus mistakes. A letter you got wrong still counts
            as a mistake after you go back and fix it.
          </li>
          <li>
            <strong>Consistency:</strong> how steady your speed was from second to second (100% is perfectly steady).
          </li>
          <li>While a letter is still being built (for example ል on the way to ሉ), it is shown in a different colour, not as a mistake.</li>
        </ul>
      </Card>
      <Card title="How to use">
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          <li>
            Type Amharic on any keyboard: the built-in keyboard turns Latin keys into fidel (s + e = ሰ). See the{' '}
            <Link href="/keyboard" className="text-main underline-offset-4 hover:underline">
              keyboard guide
            </Link>
            . Your own Amharic keyboard, such as Keyman or Gboard, works too.
          </li>
          <li>Pick a mode: time, a number of words, a short quote, zen (no timer), or your own text.</li>
          <li>Start typing. The timer starts with your first keystroke.</li>
          <li>
            <kbd className="kbd">Tab</kbd> or <kbd className="kbd">Esc</kbd> starts a new test at any time.
          </li>
          <li>Focus on accuracy first; speed follows.</li>
        </ol>
      </Card>
      <Card id="privacy" title="Privacy">
        <p className="text-sm">
          Your results and settings are saved in this browser. Nothing leaves it unless you choose to: the leaderboard and live races
          show the name you pick with your scores, and signing in keeps your progress in your account so it follows you to other devices.
          If you sign in with Google, the site receives only your name, email address and profile photo from Google: the email to sign
          you in, and the name and photo to show which account you are using and, unless you turn it off in Settings, next to your results on
          leaderboards. Your email is never shown or shared. Signing out
          removes them from this browser. Clearing your browser data, or &quot;Clear history&quot; on the progress page, deletes what
          is on this device.
        </p>
              <p className="text-sm">
          <Link href="/privacy" className="text-main underline underline-offset-2">
            Read the full privacy policy
          </Link>{' '}
          ·{' '}
          <Link href="/terms" className="text-main underline underline-offset-2">
            Terms of use
          </Link>
        </p>
      </Card>
      <Card id="credits" title="Credits">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Heritage facts: the UNESCO World Heritage Centre pages for each place, linked in the game.</li>
          <li>3D sky light: a Poly Haven sky (CC0), through the pmndrs assets collection (CC0), with its cloud texture.</li>
          <li>3D engine: three.js, React Three Fiber and drei (MIT). The heritage models are drawn for this site.</li>
          <li>Typefaces: Abyssinica SIL and Noto Sans Ethiopic (SIL Open Font License). Icons: Lucide (ISC).</li>
        </ul>
      </Card>
    </>
  );
}

function Amharic() {
  return (
    <>
      <PageHeader icon="keyboard" title="የአማርኛ መተየብ ፍጥነት ፈተና" subtitle="ፈተናው እንዴት እንደሚሠራ፣ ውጤቱ እንዴት እንደሚሰላ እና ምን እንደሚቀመጥ።" />
      <Card title="ስለ ፈተናው">
        <p>
          ይህ ለአማርኛ ቋንቋ ተብሎ የተዘጋጀ የመተየብ ፍጥነት ፈተና ነው። የመተየብ ፍጥነትዎን (በደቂቃ ስንት ቃል) እና ትክክለኛነትዎን ይለካል፤
          በትምህርቶች፣ በጨዋታዎች፣ በዕለታዊ ፈተና እና በቀጥታ ውድድሮች በየቀኑ እንዲለማመዱም ይረዳዎታል። የእንግሊዝኛ ጽሑፎችም አሉ።
        </p>
      </Card>
      <Card title="ውጤቱ እንዴት ይሰላል?">
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>
            <strong>WPM (አማርኛ):</strong> በደቂቃ በትክክል የተተየቡ ቃላት። አንድ ቃል የሚቆጠረው ሁሉም ፊደላቱ ትክክል ሲሆኑ ብቻ ነው። አንድ ፊደል
            ብዙ ጊዜ ሁለት ቁልፍ ስለሚፈልግ፣ የእንግሊዝኛው &quot;5 ፊደል = 1 ቃል&quot; ደንብ የአማርኛ ተየቢዎችን ከእውነቱ ያነሰ ያሳያል።
          </li>
          <li>
            <strong>WPM (እንግሊዝኛ):</strong> ሌሎች የመተየቢያ ድረ-ገጾች የሚጠቀሙበት መለኪያ፤ በትክክለኛ ቃላት ውስጥ ያሉ ፊደላት (ክፍተትን ጨምሮ) ለ5
            ተካፍለው በደቂቃ።
          </li>
          <li>
            <strong>ጥሬ ፍጥነት:</strong> ተመሳሳይ ስሌት፤ ነገር ግን ስህተትን ጨምሮ የተተየበውን ሁሉ ይቆጥራል።
          </li>
          <li>
            <strong>ትክክለኛነት:</strong> ትክክለኛ ፊደላት ለትክክለኛ ፊደላት እና ለስህተቶች ድምር ተካፍለው። ያረሙት ስህተትም እንደ ስህተት ይቆጠራል።
          </li>
          <li>
            <strong>ወጥነት:</strong> ፍጥነትዎ ከሰከንድ ወደ ሰከንድ ምን ያህል የተረጋጋ እንደነበር (100% ሙሉ በሙሉ የተረጋጋ ነው)።
          </li>
          <li>አንድ ፊደል ገና እየተገነባ እያለ (ለምሳሌ ል ወደ ሉ ሲሄድ) በሌላ ቀለም ይታያል እንጂ እንደ ስህተት አይቆጠርም።</li>
        </ul>
      </Card>
      <Card title="እንዴት ይጠቀሙ?">
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          <li>
            አማርኛን በማንኛውም ኪቦርድ ይጻፉ፤ አብሮ የተሠራው ኪቦርድ የላቲን ቁልፎችን ወደ ፊደል ይቀይራል (s + e = ሰ)።{' '}
            <Link href="/keyboard" className="text-main underline-offset-4 hover:underline">
              የኪቦርድ መመሪያውን
            </Link>{' '}
            ይመልከቱ። እንደ Keyman ወይም Gboard ያለ የራስዎ የአማርኛ ኪቦርድም ይሠራል።
          </li>
          <li>ዓይነቱን ይምረጡ፤ ጊዜ፣ የቃላት ብዛት፣ አጭር ጥቅስ፣ ዜን (ያለ ሰዓት) ወይም የራስዎ ጽሑፍ።</li>
          <li>መተየብ ይጀምሩ። ሰዓቱ የሚጀምረው በመጀመሪያው ቁልፍ ነው።</li>
          <li>
            <kbd className="kbd">Tab</kbd> ወይም <kbd className="kbd">Esc</kbd> በማንኛውም ጊዜ አዲስ ፈተና ይጀምራል።
          </li>
          <li>በመጀመሪያ ትክክለኛነት ላይ ያተኩሩ፤ ፍጥነት ይከተላል።</li>
        </ol>
      </Card>
      <Card id="privacy" title="ግላዊነት">
        <p className="text-sm">
          ውጤቶችዎ እና ቅንብሮችዎ በዚህ አሳሽ ውስጥ ይቀመጣሉ። ካልፈቀዱ በስተቀር ምንም አይወጣም፤ ሰንጠረዡ እና የቀጥታ ውድድሮች የመረጡትን ስም
          ከውጤቶችዎ ጋር ያሳያሉ፣ ከገቡ ደግሞ እድገትዎ በአካውንትዎ ውስጥ ተቀምጦ ወደ ሌሎች መሣሪያዎች ይከተልዎታል። በGoogle ከገቡ
          ጣቢያው ከGoogle የሚቀበለው ስምዎን፣ የኢሜይል አድራሻዎን እና የመገለጫ ፎቶዎን ብቻ ነው፤ ኢሜይሉ ለመግቢያ፣ ስሙ እና ፎቶው ደግሞ የትኛውን አካውንት እንደሚጠቀሙ
          ለማሳየት እና በቅንብሮች ውስጥ ካላጠፉት በሰንጠረዦች ላይ ከውጤቶችዎ ጋር ለማሳየት ነው። ኢሜይልዎ ለሌሎች አይታይም፣ አይጋራም። ሲወጡ ከዚህ አሳሽ ይወገዳሉ። የአሳሽዎን መረጃ ማጽዳት ወይም በእድገት ገጹ ላይ &quot;ታሪክ አጽዳ&quot; በዚህ መሣሪያ ላይ ያለውን ይሰርዛል።
        </p>
              <p className="text-sm">
          <Link href="/privacy" className="text-main underline underline-offset-2">
            ሙሉውን የግላዊነት ፖሊሲ ያንብቡ
          </Link>{' '}
          ·{' '}
          <Link href="/terms" className="text-main underline underline-offset-2">
            የአጠቃቀም ደንቦች
          </Link>
        </p>
      </Card>
      <Card id="credits" title="ምስጋና">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>የቅርስ እውነታዎች: የዩኔስኮ የዓለም ቅርስ ማዕከል ገጾች፤ በጨዋታው ውስጥ ተያይዘዋል።</li>
          <li>የ3D ሰማይ ብርሃን: የPoly Haven ሰማይ (CC0)፣ በpmndrs assets ስብስብ (CC0) በኩል፣ ከደመና ምስሉ ጋር።</li>
          <li>የ3D ሞተር: three.js፣ React Three Fiber እና drei (MIT)። የቅርሶቹ ሞዴሎች ለዚህ ጣቢያ የተሠሩ ናቸው።</li>
          <li>ፊደላት: Abyssinica SIL እና Noto Sans Ethiopic (SIL Open Font License)። ምልክቶች: Lucide (ISC)።</li>
        </ul>
      </Card>
    </>
  );
}

/** The about page, in the interface language. */
export function AboutContent() {
  const { locale } = useOptions();
  return (
    <div className="page page-gutter page-narrow space-y-6">
      {locale === 'en' ? <English /> : <Amharic />}
      <div className="pt-2 text-center">
        <Link href="/" className="btn-primary">
          {locale === 'en' ? 'Start a typing test' : 'የመተየብ ፈተና ጀምር'}
        </Link>
      </div>
    </div>
  );
}
