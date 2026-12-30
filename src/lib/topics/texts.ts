/**
 * Practice texts by topic. Proverbs are traditional Amharic sayings in the public domain;
 * every other passage was written for this site (the news items are invented practice
 * sentences, not copied articles).
 */
export type TopicId = 'general' | 'proverbs' | 'news' | 'history' | 'health' | 'technology' | 'life';

export interface Topic {
  id: TopicId;
  label: string;
  english: string;
}

export const TOPICS: readonly Topic[] = [
  { id: 'general', label: 'ሁሉም', english: 'General' },
  { id: 'proverbs', label: 'ተረትና ምሳሌ', english: 'Proverbs' },
  { id: 'news', label: 'ዜና', english: 'News' },
  { id: 'history', label: 'ታሪክና ባህል', english: 'History and culture' },
  { id: 'health', label: 'ጤናና ሳይንስ', english: 'Health and science' },
  { id: 'technology', label: 'ቴክኖሎጂ', english: 'Technology' },
  { id: 'life', label: 'የዕለት ኑሮ', english: 'Everyday life' },
];

export const TOPIC_PASSAGES: Record<Exclude<TopicId, 'general'>, readonly string[]> = {
  proverbs: [
    'ቀስ በቀስ እንቁላል በእግሩ ይሄዳል። ድር ቢያብር አንበሳ ያስር። አንድ እጅ አያጨበጭብም።',
    'ከአፍ የወጣ አፋፍ። ሳይቃጠል በቅጠል። የቸኮለች አፍሳ ለቀመች።',
    'አባይን ያላየ ምንጭ ያመሰግናል። ውሃ ሲወስድ እያሳሳቀ ነው። ሰው ለሰው መድኃኒቱ ነው።',
    'በልቶ ያልጠገበ ልሶ አይጠግብም። የሞኝ ዘፈን ሁልጊዜ አበባዬ። ሞኝና ወረቀት ያመነውን ይይዛል።',
    'የቆጡን አወርድ ብላ የብብቷን ጣለች። ሆድ ያባውን ብቅል ያወጣዋል።',
    'ዝምታ ወርቅ ነው። ጅብ ከሄደ ውሻ ጮኸ። የማያውቁት ሀገር አይናፍቅም። ላም አለኝ በሰማይ፣ ወተቷንም አላይ።',
  ],
  news: [
    'የከተማው አስተዳደር በዚህ ሳምንት አዲስ የሕዝብ ቤተ መጻሕፍት ከፈተ። ቤተ መጻሕፍቱ ከጠዋት ሁለት ሰዓት እስከ ማታ አሥራ ሁለት ሰዓት ክፍት ይሆናል። ተማሪዎች በነጻ መጠቀም ይችላሉ።',
    'በክልሉ የጣለው ዝናብ ለአርሶ አደሮች መልካም ዜና ሆኗል። የግብርና ባለሙያዎች የዘንድሮው ምርት ካለፈው ዓመት እንደሚበልጥ ይገምታሉ።',
    'ብሔራዊ ቡድኑ ትናንት ምሽት ባደረገው ጨዋታ ሁለት ለአንድ አሸንፏል። ደጋፊዎች ስታዲየሙን ሞልተው ቡድናቸውን ሲያበረታቱ አምሽተዋል።',
    'የትራንስፖርት ባለሥልጣን በዋና መንገዶች ላይ አዳዲስ የአውቶቡስ መስመሮችን ማዘጋጀቱን አስታወቀ። መስመሮቹ ከሚቀጥለው ወር ጀምሮ አገልግሎት ይሰጣሉ።',
    'በዓመታዊው የንባብ ሳምንት በርካታ ደራሲያንና አንባቢያን ተገናኝተዋል። በዝግጅቱ ላይ ለልጆች የሚሆኑ መጻሕፍት በቅናሽ ዋጋ ቀርበዋል።',
  ],
  history: [
    'ኢትዮጵያ የራሷ ፊደል ካላቸው ጥቂት የዓለም ሀገራት አንዷ ናት። የግዕዝ ፊደል ለብዙ መቶ ዓመታት ለጽሑፍና ለትምህርት አገልግሏል።',
    'የቡና ሥነ ሥርዓት ቤተሰብንና ጎረቤትን የሚያሰባስብ ባህል ነው። ቡናው ሦስት ጊዜ ይፈላል፤ አቦል፣ ቶና እና በረካ ይባላል።',
    'የላሊበላ ውቅር አብያተ ክርስቲያናት ከአንድ ወጥ ድንጋይ ተፈልፍለው የተሠሩ ናቸው። ዛሬም በዓለም ዙሪያ ያሉ ጎብኚዎችን ያስደንቃሉ።',
    'መስቀል በየዓመቱ በመስከረም ወር በደመራ ሥነ ሥርዓት ይከበራል። ሰዎች በአደባባይ ተሰብስበው ደመራውን ያበራሉ፤ ዘፈንና ጭፈራም ይታያል።',
    'የኢትዮጵያ የቀን አቆጣጠር አሥራ ሦስት ወራት አሉት። አሥራ ሁለቱ ወራት ሠላሳ ሠላሳ ቀናት ሲኖራቸው፣ ጳጉሜን አምስት ወይም ስድስት ቀናት አሏት።',
  ],
  health: [
    'በቀን በቂ ውሃ መጠጣት ለሰውነት ጤና አስፈላጊ ነው። ውሃ የሰውነትን ሙቀት ለመቆጣጠርና ምግብ በደንብ እንዲፈጭ ይረዳል።',
    'በየቀኑ ቢያንስ ለሠላሳ ደቂቃ በእግር መጓዝ ልብን ያጠነክራል። እንቅስቃሴ ጭንቀትን ይቀንሳል፤ እንቅልፍንም ያሻሽላል።',
    'ፀሐይ ከምድር በጣም ርቃ የምትገኝ ትልቅ ኮከብ ናት። የፀሐይ ብርሃን ወደ ምድር ለመድረስ ስምንት ደቂቃ ያህል ይወስድበታል።',
    'እጅን በሳሙናና በውሃ መታጠብ ብዙ በሽታዎችን ይከላከላል። በተለይ ከምግብ በፊትና ከመጸዳጃ ቤት በኋላ እጅን መታጠብ ልማድ ማድረግ ይገባል።',
    'ዕፅዋት የፀሐይን ብርሃን ተጠቅመው የራሳቸውን ምግብ ያዘጋጃሉ። በዚህ ሂደት ለሕይወት አስፈላጊ የሆነውን ኦክስጅን ይለቃሉ።',
  ],
  technology: [
    'ሞባይል ስልክ የዕለት ኑሯችን አካል ሆኗል። በስልካችን ገንዘብ እንልካለን፣ ዜና እናነባለን፣ ከቤተሰባችንም ጋር እንገናኛለን።',
    'ጠንካራ የይለፍ ቃል ፊደላትን፣ ቁጥሮችንና ምልክቶችን ያቀላቅላል። አንድን የይለፍ ቃል ለብዙ አካውንቶች አለመጠቀም ደህንነትን ይጨምራል።',
    'በአማርኛ በፍጥነት መተየብ መቻል ለሥራና ለትምህርት ትልቅ ጥቅም አለው። በየቀኑ ጥቂት ደቂቃዎች መለማመድ ፍጥነትን በፍጥነት ያሻሽላል።',
    'ኢንተርኔት ዓለምን አቀራርቧል። ተማሪዎች በቤታቸው ሆነው ትምህርት መከታተል፣ ነጋዴዎችም ዕቃቸውን በመስመር ላይ መሸጥ ይችላሉ።',
    'ኮምፒውተር ፕሮግራም ማለት ኮምፒውተሩ ምን እንደሚሠራ የሚነግሩ ትእዛዛት ስብስብ ነው። ፕሮግራም መጻፍን ማንም ሰው በትዕግሥት መማር ይችላል።',
  ],
  life: [
    'ጠዋት ተነስቼ ቁርሴን በላሁ። ከዚያ ልጆቹን ወደ ትምህርት ቤት አድርሼ ወደ ሥራ ሄድኩ። ቀኑ ሥራ የበዛበት ቢሆንም ጥሩ ነበር።',
    'ቅዳሜ ገበያ ሄደን ቲማቲም፣ ሽንኩርትና ጤፍ ገዛን። ዋጋው ከባለፈው ሳምንት ትንሽ ጨምሯል።',
    'ጎረቤታችን ለልጃቸው የልደት በዓል አዘጋጅተው ጠሩን። ብዙ ልጆች መጥተው ሲጫወቱ ዋሉ፤ ቤቱም በሳቅ ተሞላ።',
    'ዛሬ ምሳ ላይ ሽሮና እንጀራ ተመገብን። ከምሳ በኋላ ቡና ተፈልቶ ከጓደኞቼ ጋር ረጅም ጊዜ ተጫወትን።',
    'የሚቀጥለው ሳምንት ፈተና ስላለብኝ ማታ ማታ አጠናለሁ። ጓደኛዬ በሂሳብ ትምህርት ሊረዳኝ ቃል ገብቶልኛል።',
  ],
};

export function isTopicId(value: unknown): value is TopicId {
  return typeof value === 'string' && TOPICS.some((t) => t.id === value);
}

/** Topics that apply: Amharic tests that type passages (timed or a single quote). */
export function topicApplies(language: string, mode: string): boolean {
  return language === 'amharic' && (mode === 'time' || mode === 'quote');
}

/**
 * A passage on a topic. A timed test needs more than one passage at a time, so
 * `count` passages are joined, never the same one twice in a row.
 */
export function topicText(topic: Exclude<TopicId, 'general'>, count = 1, random: () => number = Math.random, avoid?: string): string {
  const pool = TOPIC_PASSAGES[topic];
  const chosen: string[] = [];
  let last = avoid;
  for (let i = 0; i < count; i++) {
    const options = pool.length > 1 ? pool.filter((p) => !(last && last.endsWith(p)) && !chosen.includes(p)) : pool;
    const next = (options.length ? options : pool)[Math.floor(random() * (options.length || pool.length))];
    chosen.push(next);
    last = next;
  }
  return chosen.join(' ');
}
