import { AmharicTextSample } from '@/types/typing';

export const TEST_CONFIG = {
  durations: {
    short: 15, // 15 seconds
    medium: 30, // 30 seconds
    long: 60, // 1 minute
    extended: 120, // 2 minutes
  },
  wordCounts: {
    short: 10,
    medium: 25,
    long: 50,
    extended: 100,
  },
  thresholds: {
    beginner: { wpm: 0, accuracy: 0 },
    intermediate: { wpm: 20, accuracy: 80 },
    advanced: { wpm: 40, accuracy: 90 },
    expert: { wpm: 60, accuracy: 95 },
  },
  defaultDuration: 30,
  defaultWordCount: 25,
  defaultTextLength: 'medium' as const,
  defaultDifficulty: 'medium' as const,
} as const;

export const AMHARIC_TEXT_SAMPLES: AmharicTextSample[] = [
  // Easy samples
  {
    id: 'easy-1',
    text: 'ሰላም እንዴት ናችሁ? እኔ በጣም ደስ ይለኛል። ሰላም እንዴት ናችሁ? እኔ በጣም ደስ ይለኛል።',
    difficulty: 'easy',
    category: 'greetings'
  },
  {
    id: 'easy-2',
    text: 'ዛሬ የምንደርሰው ቀን በጣም ደስ ይለኛል። ዛሬ የምንደርሰው ቀን በጣም ደስ ይለኛል።',
    difficulty: 'easy',
    category: 'daily'
  },
  {
    id: 'easy-3',
    text: 'አዲስ አበባ የኢትዮጵያ ዋና ከተማ ናት። አዲስ አበባ የኢትዮጵያ ዋና ከተማ ናት።',
    difficulty: 'easy',
    category: 'geography'
  },
  
  // Medium samples
  {
    id: 'medium-1',
    text: 'በኢትዮጵያ ውስጥ ብዙ የተለያዩ ባህሎች አሉ። እያንዳንዱ ክልል የራሱ የተለየ ባህል አለው። በኢትዮጵያ ውስጥ ብዙ የተለያዩ ባህሎች አሉ። እያንዳንዱ ክልል የራሱ የተለየ ባህል አለው።',
    difficulty: 'medium',
    category: 'culture'
  },
  {
    id: 'medium-2',
    text: 'ትምህርት የሰው ልጅ መሰረታዊ መብት ነው። ሁሉም ሰው ትምህርት የሚያገኝበት መብት አለው። ትምህርት የሰው ልጅ መሰረታዊ መብት ነው። ሁሉም ሰው ትምህርት የሚያገኝበት መብት አለው።',
    difficulty: 'medium',
    category: 'education'
  },
  {
    id: 'medium-3',
    text: 'የተፈጥሮ ሀብት መጠበቅ ሁላችንም ሃላፊነት ነው። ለወደፊት ትውልዶች የሚያስፈልገውን እንጠብቅ። የተፈጥሮ ሀብት መጠበቅ ሁላችንም ሃላፊነት ነው። ለወደፊት ትውልዶች የሚያስፈልገውን እንጠብቅ።',
    difficulty: 'medium',
    category: 'environment'
  },
  
  // Hard samples
  {
    id: 'hard-1',
    text: 'የኢትዮጵያ ታሪክ በጣም የተለያየ እና የተሞላ ነው። ከጥንት ጀምሮ በርካታ የታሪክ ክስተቶች ተከስተዋል። የአክሱም መንግሥት፣ የሰሎሞን ዘር፣ የሚያስተላልፍ ታሪክ እና የተለያዩ የባህል እና የሃይማኖት ተፅእኖዎች አሉ። የኢትዮጵያ ታሪክ በጣም የተለያየ እና የተሞላ ነው። ከጥንት ጀምሮ በርካታ የታሪክ ክስተቶች ተከስተዋል። የአክሱም መንግሥት፣ የሰሎሞን ዘር፣ የሚያስተላልፍ ታሪክ እና የተለያዩ የባህል እና የሃይማኖት ተፅእኖዎች አሉ።',
    difficulty: 'hard',
    category: 'history'
  },
  {
    id: 'hard-2',
    text: 'የሳይንስ እና ቴክኖሎጂ ልማት በዘመናዊ ዓለም ውስጥ በጣም አስፈላጊ ሆኗል። የኮምፒዩተር፣ የኢንተርኔት፣ የሰውነት ማሽን፣ የሃርድዌር እና ሶፍትዌር ልማት የሰው ልጅን ሕይወት በርካታ ቀላል አድርጓል። የሳይንስ እና ቴክኖሎጂ ልማት በዘመናዊ ዓለም ውስጥ በጣም አስፈላጊ ሆኗል። የኮምፒዩተር፣ የኢንተርኔት፣ የሰውነት ማሽን፣ የሃርድዌር እና ሶፍትዌር ልማት የሰው ልጅን ሕይወት በርካታ ቀላል አድርጓል።',
    difficulty: 'hard',
    category: 'technology'
  },
  {
    id: 'hard-3',
    text: 'የኢኮኖሚ እና የፖለቲካ ስርዓቶች በሰው ልጅ ማህበረሰብ ውስጥ በጣም አስፈላጊ ሚና ይጫወታሉ። የገንዘብ አያያዝ፣ የገበያ ኢኮኖሚ፣ የመንግሥት አስተዳደር፣ የሕግ እና የፍትህ ስርዓቶች ሁሉም በጋራ የማህበረሰብ ልማትን ያስተባብራሉ። የኢኮኖሚ እና የፖለቲካ ስርዓቶች በሰው ልጅ ማህበረሰብ ውስጥ በጣም አስፈላጊ ሚና ይጫወታሉ። የገንዘብ አያያዝ፣ የገበያ ኢኮኖሚ፣ የመንግሥት አስተዳደር፣ የሕግ እና የፍትህ ስርዓቶች ሁሉም በጋራ የማህበረሰብ ልማትን ያስተባብራሉ።',
    difficulty: 'hard',
    category: 'economics'
  }
];

export const STORAGE_KEYS = {
  LEADERBOARD: 'amharic-typing-leaderboard',
  USER_PREFERENCES: 'amharic-typing-preferences',
  TEST_HISTORY: 'amharic-typing-history',
} as const;