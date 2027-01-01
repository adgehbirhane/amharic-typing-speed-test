'use client';

import React from 'react';
import { LegalPage, type LegalDocument, type LegalLocale } from './LegalPage';

export const TERMS: Record<LegalLocale, LegalDocument> = {
  en: {
    title: 'Terms of Use',
    intro:
      'These terms apply when you use the Amharic Typing Test (አማርኛን እንጻፍ) at typing.belay.et. By using the site you agree to them. If you do not agree, please do not use the site.',
    sections: [
      {
        id: 'service',
        title: 'The service',
        blocks: [
          'The site offers typing tests, lessons, games, a daily challenge, leaderboards and live races for Amharic and English. It is free to use, and most of it works without an account.',
        ],
      },
      {
        id: 'account',
        title: 'Your account',
        blocks: [
          'An account is optional. You can sign in with Google or with a link sent to your email. You are responsible for what happens in your account, so keep access to your Google account or email safe.',
          {
            text: 'You can delete your account at any time on the {link}.',
            link: { href: '/account', label: 'Account page' },
          },
        ],
      },
      {
        id: 'fair',
        title: 'Fair play',
        blocks: [
          'Leaderboards and live races are only fair if everyone types for themselves. When you use them, please:',
          {
            list: [
              'Type the results yourself, without scripts, bots, macros or pasted text.',
              'Choose a name that is not offensive, does not pretend to be someone else, and contains no links or advertising.',
              'Do not try to break, overload or get around the site\u2019s checks.',
            ],
          },
          'We may remove results or names that break these rules, and limit access for people who repeatedly break them.',
        ],
      },
      {
        id: 'content',
        title: 'Content',
        blocks: [
          'Passages, lessons, drawings and the 3D scenes are provided for practice and learning. Facts about heritage places come from the UNESCO World Heritage Centre and are linked in the game. The site\u2019s source code is public on GitHub.',
        ],
      },
      {
        id: 'availability',
        title: 'Availability',
        blocks: [
          'We work to keep the site running and your data safe, but the site is provided as it is, without guarantees. Features may change, pause or end, and shared features can be unavailable at times. Keep in mind that results saved only in your browser are lost if you clear its data.',
        ],
      },
      {
        id: 'liability',
        title: 'Limitation of liability',
        blocks: [
          'To the extent the law allows, we are not responsible for indirect losses, or for loss of data or results, that come from using or not being able to use the site.',
        ],
      },
      {
        id: 'privacy',
        title: 'Privacy',
        blocks: [
          {
            text: 'How we handle your information is explained in the {link}.',
            link: { href: '/privacy', label: 'Privacy Policy' },
          },
        ],
      },
      {
        id: 'changes',
        title: 'Changes to these terms',
        blocks: ['If these terms change, the new version is posted here with a new date at the top. Using the site after a change means you accept the new terms.'],
      },
    ],
  },
  am: {
    title: 'የአጠቃቀም ደንቦች',
    intro:
      'እነዚህ ደንቦች typing.belay.et ላይ ያለውን አማርኛን እንጻፍ (Amharic Typing Test) ሲጠቀሙ ይሠራሉ። ጣቢያውን በመጠቀም በደንቦቹ ይስማማሉ። ካልተስማሙ እባክዎ ጣቢያውን አይጠቀሙ።',
    sections: [
      {
        id: 'service',
        title: 'አገልግሎቱ',
        blocks: [
          'ጣቢያው ለአማርኛና ለእንግሊዝኛ የመተየብ ፈተናዎችን፣ ትምህርቶችን፣ ጨዋታዎችን፣ ዕለታዊ ፈተናን፣ ሰንጠረዦችን እና የቀጥታ ውድድሮችን ያቀርባል። በነጻ ይጠቀሙበታል፤ አብዛኛው ክፍል ያለ አካውንት ይሠራል።',
        ],
      },
      {
        id: 'account',
        title: 'አካውንትዎ',
        blocks: [
          'አካውንት አማራጭ ነው። በGoogle ወይም ወደ ኢሜይልዎ በሚላክ ሊንክ መግባት ይችላሉ። በአካውንትዎ ውስጥ ለሚደረገው ኃላፊነቱ የእርስዎ ነው፤ ስለዚህ የGoogle አካውንትዎን ወይም ኢሜይልዎን በጥንቃቄ ይያዙ።',
          {
            text: 'አካውንትዎን በማንኛውም ጊዜ በ{link} ላይ ማጥፋት ይችላሉ።',
            link: { href: '/account', label: 'የአካውንት ገጽ' },
          },
        ],
      },
      {
        id: 'fair',
        title: 'ፍትሐዊ ጨዋታ',
        blocks: [
          'ሰንጠረዦችና የቀጥታ ውድድሮች ፍትሐዊ የሚሆኑት ሁሉም ሰው ራሱ ሲተይብ ብቻ ነው። ሲጠቀሙባቸው እባክዎ፦',
          {
            list: [
              'ውጤቱን ራስዎ ይተይቡ፤ ስክሪፕት፣ ቦት፣ ማክሮ ወይም የተለጠፈ ጽሑፍ አይጠቀሙ።',
              'ስድብ የሌለበት፣ ሌላ ሰውን የማይመስል፣ ሊንክ ወይም ማስታወቂያ የሌለበት ስም ይምረጡ።',
              'የጣቢያውን ማረጋገጫዎች ለመስበር፣ ለማጨናነቅ ወይም ለማለፍ አይሞክሩ።',
            ],
          },
          'እነዚህን ደንቦች የሚጥሱ ውጤቶችን ወይም ስሞችን ልናስወግድ፣ ደጋግመው የሚጥሱትንም ልንገድብ እንችላለን።',
        ],
      },
      {
        id: 'content',
        title: 'ይዘት',
        blocks: [
          'አንቀጾቹ፣ ትምህርቶቹ፣ ሥዕሎቹ እና የ3D ትዕይንቶቹ ለልምምድና ለትምህርት የቀረቡ ናቸው። ስለ ቅርስ ቦታዎች ያሉት እውነታዎች ከዩኔስኮ የዓለም ቅርስ ማዕከል የተወሰዱ ሲሆን በጨዋታው ውስጥ ተያይዘዋል። የጣቢያው ኮድ በGitHub ላይ ለሁሉም ክፍት ነው።',
        ],
      },
      {
        id: 'availability',
        title: 'የአገልግሎቱ መገኘት',
        blocks: [
          'ጣቢያው እንዲሠራና መረጃዎ ደህና እንዲሆን እንጥራለን፤ ሆኖም ጣቢያው ያለ ዋስትና እንዳለ ነው የሚቀርበው። አገልግሎቶች ሊቀየሩ፣ ሊቆሙ ወይም ሊያበቁ ይችላሉ፤ የጋራ አገልግሎቶችም አንዳንድ ጊዜ ላይገኙ ይችላሉ። በአሳሽዎ ውስጥ ብቻ የተቀመጡ ውጤቶች የአሳሹን መረጃ ሲያጸዱ እንደሚጠፉ ያስታውሱ።',
        ],
      },
      {
        id: 'liability',
        title: 'የኃላፊነት ገደብ',
        blocks: [
          'ሕግ በሚፈቅደው መጠን ጣቢያውን በመጠቀም ወይም መጠቀም ባለመቻል ለሚመጡ ቀጥተኛ ላልሆኑ ጉዳቶች ወይም ለመረጃና ለውጤት መጥፋት ኃላፊነት አንወስድም።',
        ],
      },
      {
        id: 'privacy',
        title: 'ግላዊነት',
        blocks: [
          {
            text: 'መረጃዎን እንዴት እንደምንይዝ በ{link} ውስጥ ተብራርቷል።',
            link: { href: '/privacy', label: 'የግላዊነት ፖሊሲ' },
          },
        ],
      },
      {
        id: 'changes',
        title: 'የደንቦቹ ለውጦች',
        blocks: ['ደንቦቹ ከተቀየሩ አዲሱ እዚህ ከላይ ካለው አዲስ ቀን ጋር ይለጠፋል። ከለውጡ በኋላ ጣቢያውን መጠቀም አዲሶቹን ደንቦች መቀበል ነው።'],
      },
    ],
  },
};

export function TermsContent() {
  return <LegalPage icon="check" documents={TERMS} testId="terms-page" />;
}
