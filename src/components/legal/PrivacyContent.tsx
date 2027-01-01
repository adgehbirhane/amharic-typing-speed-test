'use client';

import React from 'react';
import { LegalPage, type LegalDocument, type LegalLocale } from './LegalPage';

const GOOGLE_POLICY = 'https://developers.google.com/terms/api-services-user-data-policy';

export const PRIVACY: Record<LegalLocale, LegalDocument> = {
  en: {
    title: 'Privacy Policy',
    intro:
      'This policy explains what the Amharic Typing Test (አማርኛን እንጻፍ) at typing.belay.et keeps, where it is kept, why, and how you can delete it. In short: the site works without an account, there are no ads and no trackers, and we collect only what a feature you choose needs.',
    sections: [
      {
        id: 'device',
        title: 'What stays on your device',
        blocks: [
          'Your test results, lesson progress, streaks, goals, badges, game scores, settings and the name you choose for leaderboards are saved in your own browser (its local storage). They are not sent anywhere unless you sign in or use a shared feature below.',
          'The site does not use advertising, analytics or tracking cookies, and it does not load fonts or scripts from other companies.',
        ],
      },
      {
        id: 'google',
        title: 'Signing in with Google',
        blocks: [
          'Signing in is optional. If you choose "Continue with Google", Google shares three things with us, and only after you agree on Google\u2019s own screen:',
          {
            list: [
              'Your email address: to create and identify your account.',
              'Your name: to show you which account you are signed in with, and, unless you pick another name, your first name on leaderboards.',
              'Your profile photo: shown next to your name in the top bar, on the Account page and on leaderboards.',
            ],
          },
          'We do not receive your Google password, and we do not ask for access to your Gmail, contacts, Drive, calendar or any other Google data. We never show your email to other people, never sell it, and never use it for advertising.',
          'Leaderboards show your leaderboard name and photo next to your results. In Settings \u2192 Leaderboards you can change the name, hide the photo, or stop appearing on leaderboards at all.',
          {
            text: 'Our use of information received from Google APIs follows the {link}, including its Limited Use requirements.',
            link: { href: GOOGLE_POLICY, label: 'Google API Services User Data Policy' },
          },
        ],
      },
      {
        id: 'server',
        title: 'What is kept on our server',
        blocks: [
          'Shared features run on Supabase, the database and sign-in service the site uses. It keeps:',
          {
            list: [
              'Your account: email address, name and profile photo link from Google (or just the email, if you sign in with an email link).',
              'Your leaderboard profile: the name and photo leaderboards show, and whether you chose to appear on them.',
              'Your synced progress, so it is the same on every device you sign in on: the same kinds of results and settings listed above.',
              'Leaderboard results you send: the name you chose, speed, accuracy, test length, language and the date. These are public on the leaderboard.',
              'For leaderboards without an account, a random anonymous ID made by this browser, so each person gets one official score.',
              'If you turn on daily reminders: the browser\u2019s notification address, the hour you picked and your time zone.',
            ],
          },
          'Live races send your chosen name and typing progress to the other people in the race while it runs. Races are not stored.',
        ],
      },
      {
        id: 'use',
        title: 'Why we use it',
        blocks: [
          'Only to run the features you use: signing you in, keeping your progress in sync, showing leaderboards and live races, and sending the reminders you asked for. We do not build profiles about you, and we do not share or sell your information.',
        ],
      },
      {
        id: 'services',
        title: 'Services that handle your information',
        blocks: [
          {
            list: [
              'Supabase: stores the account and shared data described above, and handles sign-in.',
              'Google: confirms who you are when you choose to sign in with Google.',
              'Vercel: hosts the website. Like any web host, it keeps short-lived technical logs, such as IP addresses, to run and protect the site.',
              'Your browser\u2019s push service (for example Google or Apple): delivers daily reminders, only if you turn them on.',
            ],
          },
        ],
      },
      {
        id: 'delete',
        title: 'Keeping and deleting your information',
        blocks: [
          'Account information is kept until you delete your account. You can download a copy of your data at any time with "Download my data" on the Account page.',
          {
            text: 'To delete your account, sign in and open the {link}, then choose "Delete account". This removes your account, your synced progress and your leaderboard results from our server straight away.',
            link: { href: '/account', label: 'Account page' },
          },
          'To delete what is saved on this device, use "Clear history" on the Progress page, or clear this site\u2019s data in your browser settings. Signing out removes your account details from this browser.',
          'To stop daily reminders, turn them off on the Progress page; this deletes the reminder subscription.',
          'You can also remove this site\u2019s access from your Google account at any time under Security \u2192 Third-party apps and services.',
        ],
      },
      {
        id: 'security',
        title: 'Security',
        blocks: [
          'All traffic uses HTTPS. Database rules let each person read and change only their own progress, and every leaderboard result is checked by the database before it is saved.',
        ],
      },
      {
        id: 'children',
        title: 'Children',
        blocks: [
          'Anyone can practise without an account. Children under 13, or under the age of digital consent where they live, should sign in only with a parent\u2019s or guardian\u2019s permission. If you think a child has given us information without permission, contact us and we will delete it.',
        ],
      },
      {
        id: 'changes',
        title: 'Changes to this policy',
        blocks: ['If this policy changes, the new version is posted here with a new date at the top.'],
      },
    ],
  },
  am: {
    title: 'የግላዊነት ፖሊሲ',
    intro:
      'ይህ ፖሊሲ typing.belay.et ላይ ያለው አማርኛን እንጻፍ (Amharic Typing Test) ምን እንደሚያስቀምጥ፣ የት እንደሚያስቀምጥ፣ ለምን እንደሆነ እና እንዴት ማጥፋት እንደሚችሉ ያብራራል። በአጭሩ፦ ጣቢያው ያለ አካውንት ይሠራል፤ ማስታወቂያም መከታተያም የለውም፤ የምንሰበስበው እርስዎ የመረጡት አገልግሎት የሚያስፈልገውን ብቻ ነው።',
    sections: [
      {
        id: 'device',
        title: 'በመሣሪያዎ ላይ የሚቀመጠው',
        blocks: [
          'የፈተና ውጤቶችዎ፣ የትምህርት ደረጃዎ፣ ተከታታይ ቀናትዎ፣ ግቦችዎ፣ ባጆችዎ፣ የጨዋታ ውጤቶችዎ፣ ቅንብሮችዎ እና ለሰንጠረዥ የመረጡት ስም በራስዎ አሳሽ ውስጥ ይቀመጣሉ። ካልገቡ ወይም ከታች ያሉትን የጋራ አገልግሎቶች ካልተጠቀሙ በስተቀር ወደ የትም አይላኩም።',
          'ጣቢያው ማስታወቂያ፣ የአጠቃቀም መለኪያ ወይም መከታተያ ኩኪ አይጠቀምም፤ ከሌሎች ድርጅቶች ፊደል ወይም ኮድ አይጭንም።',
        ],
      },
      {
        id: 'google',
        title: 'በGoogle መግባት',
        blocks: [
          'መግባት አማራጭ ነው። «በGoogle ይቀጥሉ»ን ከመረጡ Google በራሱ ገጽ ላይ ከፈቀዱ በኋላ ብቻ ሦስት ነገሮችን ያጋራናል፦',
          {
            list: [
              'የኢሜይል አድራሻዎ፦ አካውንትዎን ለመክፈትና ለመለየት።',
              'ስምዎ፦ በየትኛው አካውንት እንደገቡ ለማሳየት፤ ሌላ ስም ካልመረጡ ደግሞ የመጀመሪያ ስምዎ በሰንጠረዦች ላይ።',
              'የመገለጫ ፎቶዎ፦ ከላይኛው አሞሌ፣ ከአካውንት ገጹ እና ከሰንጠረዦች ላይ ከስምዎ ጋር ይታያል።',
            ],
          },
          'የGoogle የይለፍ ቃልዎን አንቀበልም፤ Gmail፣ እውቂያዎች፣ Drive፣ የቀን መቁጠሪያ ወይም ሌላ የGoogle መረጃዎን አንጠይቅም። ኢሜይልዎን ለሌሎች አናሳይም፣ አንሸጥም፣ ለማስታወቂያም አንጠቀምበትም።',
          'ሰንጠረዦች ከውጤቶችዎ ጋር የሰንጠረዥ ስምዎን እና ፎቶዎን ያሳያሉ። በቅንብሮች → ሰንጠረዦች ውስጥ ስሙን መቀየር፣ ፎቶውን መደበቅ ወይም ጨርሶ በሰንጠረዦች ላይ ላለመታየት መምረጥ ይችላሉ።',
          {
            text: 'ከGoogle APIs የምንቀበለውን መረጃ የምንጠቀመው የ{link} በሚፈቅደው መሠረት ነው፤ የLimited Use ገደቦችንም ጨምሮ።',
            link: { href: GOOGLE_POLICY, label: 'Google API Services User Data Policy' },
          },
        ],
      },
      {
        id: 'server',
        title: 'በአገልጋያችን ላይ የሚቀመጠው',
        blocks: [
          'የጋራ አገልግሎቶቹ ጣቢያው በሚጠቀምበት የመረጃ ቋትና የመግቢያ አገልግሎት Supabase ላይ ይሠራሉ። እዚያ የሚቀመጡት፦',
          {
            list: [
              'አካውንትዎ፦ ከGoogle የመጣው የኢሜይል አድራሻ፣ ስም እና የፎቶ ሊንክ (በኢሜይል ሊንክ ከገቡ ኢሜይሉ ብቻ)።',
              'የሰንጠረዥ መገለጫዎ፦ ሰንጠረዦች የሚያሳዩት ስም እና ፎቶ፣ እንዲሁም በሰንጠረዦች ላይ ለመታየት መምረጥዎ።',
              'የተመሳሰለው እድገትዎ፦ በገቡበት መሣሪያ ሁሉ አንድ እንዲሆን፤ ከላይ የተዘረዘሩት ዓይነት ውጤቶችና ቅንብሮች።',
              'የሚልኳቸው የሰንጠረዥ ውጤቶች፦ የመረጡት ስም፣ ፍጥነት፣ ትክክለኛነት፣ የፈተናው ርዝመት፣ ቋንቋ እና ቀን። እነዚህ በሰንጠረዡ ላይ ለሁሉም ይታያሉ።',
              'ያለ አካውንት ለሚሠሩ ሰንጠረዦች ይህ አሳሽ የሚፈጥረው የዘፈቀደ ማንነት የማይገልጽ መለያ፤ እያንዳንዱ ሰው አንድ ይፋዊ ውጤት እንዲኖረው።',
              'ዕለታዊ ማስታወሻ ካበሩ፦ የአሳሹ የማሳወቂያ አድራሻ፣ የመረጡት ሰዓት እና የሰዓት ሰቅዎ።',
            ],
          },
          'የቀጥታ ውድድሮች ውድድሩ እስኪያልቅ ድረስ የመረጡትን ስም እና የመተየብ ሂደትዎን ለሌሎቹ ተወዳዳሪዎች ይልካሉ። ውድድሮች አይቀመጡም።',
        ],
      },
      {
        id: 'use',
        title: 'ለምን እንጠቀምበታለን',
        blocks: [
          'የሚጠቀሙባቸውን አገልግሎቶች ለማስኬድ ብቻ፦ እርስዎን ለማስገባት፣ እድገትዎን ለማመሳሰል፣ ሰንጠረዦችንና የቀጥታ ውድድሮችን ለማሳየት እና የጠየቁትን ማስታወሻ ለመላክ። ስለ እርስዎ መገለጫ አንሠራም፤ መረጃዎን አናጋራም፣ አንሸጥም።',
        ],
      },
      {
        id: 'services',
        title: 'መረጃዎን የሚይዙ አገልግሎቶች',
        blocks: [
          {
            list: [
              'Supabase፦ ከላይ የተገለጸውን የአካውንትና የጋራ መረጃ ያስቀምጣል፤ መግቢያውንም ያስተናግዳል።',
              'Google፦ በGoogle ለመግባት ሲመርጡ ማንነትዎን ያረጋግጣል።',
              'Vercel፦ ድረ ገጹን ያስተናግዳል። እንደማንኛውም አስተናጋጅ ጣቢያውን ለማስኬድና ለመጠበቅ እንደ IP አድራሻ ያሉ ለአጭር ጊዜ የሚቆዩ ቴክኒካዊ መዝገቦችን ይይዛል።',
              'የአሳሽዎ የማሳወቂያ አገልግሎት (ለምሳሌ የGoogle ወይም የApple)፦ ዕለታዊ ማስታወሻ ካበሩ ብቻ ያደርሳል።',
            ],
          },
        ],
      },
      {
        id: 'delete',
        title: 'መረጃዎን ማቆየትና ማጥፋት',
        blocks: [
          'የአካውንት መረጃ አካውንትዎን እስኪያጠፉ ድረስ ይቆያል። በአካውንት ገጹ ላይ «መረጃዬን አውርድ»ን ተጠቅመው በማንኛውም ጊዜ የመረጃዎን ቅጂ ማውረድ ይችላሉ።',
          {
            text: 'አካውንትዎን ለማጥፋት ገብተው {link}ን ይክፈቱና «አካውንቱን አጥፋ»ን ይምረጡ። አካውንትዎ፣ የተመሳሰለው እድገትዎ እና የሰንጠረዥ ውጤቶችዎ ወዲያውኑ ከአገልጋያችን ይጠፋሉ።',
            link: { href: '/account', label: 'የአካውንት ገጽ' },
          },
          'በዚህ መሣሪያ ላይ ያለውን ለማጥፋት በእድገት ገጹ ላይ «ታሪክ አጽዳ»ን ይጠቀሙ፣ ወይም በአሳሽዎ ቅንብሮች ውስጥ የዚህን ጣቢያ መረጃ ያጽዱ። መውጣት የአካውንት መረጃዎን ከዚህ አሳሽ ያስወግዳል።',
          'ዕለታዊ ማስታወሻን ለማቆም በእድገት ገጹ ላይ ያጥፉት፤ የማስታወሻ ምዝገባውም ይጠፋል።',
          'በማንኛውም ጊዜ በGoogle አካውንትዎ ውስጥ በSecurity → Third-party apps and services ስር የዚህን ጣቢያ ፈቃድ ማንሳት ይችላሉ።',
        ],
      },
      {
        id: 'security',
        title: 'ደህንነት',
        blocks: [
          'ሁሉም ግንኙነት በHTTPS ይከናወናል። የመረጃ ቋቱ ደንቦች እያንዳንዱ ሰው የራሱን እድገት ብቻ እንዲያነብና እንዲቀይር ይፈቅዳሉ፤ እያንዳንዱ የሰንጠረዥ ውጤት ከመቀመጡ በፊት በመረጃ ቋቱ ይረጋገጣል።',
        ],
      },
      {
        id: 'children',
        title: 'ልጆች',
        blocks: [
          'ማንም ሰው ያለ አካውንት መለማመድ ይችላል። ከ13 ዓመት በታች የሆኑ ልጆች (ወይም በሚኖሩበት አገር ከተወሰነው ዕድሜ በታች) የወላጅ ወይም የአሳዳጊ ፈቃድ ካላቸው ብቻ ይግቡ። አንድ ልጅ ያለ ፈቃድ መረጃ እንደሰጠን ካሰቡ ያሳውቁን፤ እናጠፋዋለን።',
        ],
      },
      {
        id: 'changes',
        title: 'የዚህ ፖሊሲ ለውጦች',
        blocks: ['ፖሊሲው ከተቀየረ አዲሱ እዚህ ከላይ ካለው አዲስ ቀን ጋር ይለጠፋል።'],
      },
    ],
  },
};

export function PrivacyContent() {
  return <LegalPage icon="shield" documents={PRIVACY} testId="privacy-page" />;
}
