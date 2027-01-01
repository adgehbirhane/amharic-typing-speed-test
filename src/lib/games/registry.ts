import type { IconName } from '@/components/icons/Icon';
export type GameId = 'heritage-journey' | 'car-race' | 'word-rain' | 'balloon-pop' | 'typing-defense';

export interface GameInfo {
  id: GameId;
  title: string;
  englishTitle: string;
  description: string;
  /** What the game trains, shown on its card. */
  skill: string;
  englishDescription: string;
  englishSkill: string;
  /** Icon from the animated icon set. */
  icon: IconName;
  /** A short label on the game's card, such as "3D". */
  badge?: string;
}

export const GAMES: GameInfo[] = [
  {
    id: 'heritage-journey',
    title: 'የቅርስ ጉዞ',
    englishTitle: 'Heritage Journey',
    description: 'ከአክሱም እስከ ኮንሶ ስምንት የኢትዮጵያ ቅርሶችን በ3D ይጎብኙ። ስለ ቦታው ያለውን ጽሑፍ ሲተይቡ በውስጡ ይጓዛሉ፤ እያንዳንዱ ትክክለኛ ፊደል ወደፊት ያራምድዎታል።',
    skill: 'ትክክለኛ እና ቋሚ ፍጥነት፤ ስለ ቅርሶቻችን መማር',
    englishDescription: 'Walk through eight Ethiopian heritage places in 3D, from Aksum to Konso. Every correct letter you type takes you further inside.',
    englishSkill: 'Accurate, steady typing while learning about heritage',
    icon: 'stela',
    badge: '3D',
  },
  {
    id: 'car-race',
    title: 'የመኪና ውድድር',
    englishTitle: 'Car Race',
    description: 'አንቀጹን ይተይቡ፤ መኪናዎ በትክክል በሚተይቡት መጠን ይፈጥናል። ከሦስት ተወዳዳሪዎች እና ከራስዎ ምርጥ ውጤት ጋር ይወዳደሩ፤ ሲያሸንፉ ተወዳዳሪዎቹ ወደሚፈጥኑበት ቀጣዩ ደረጃ ይሸጋገራሉ።',
    skill: 'ረጅም ጽሑፍ በቋሚ ፍጥነት መተየብ',
    englishDescription: 'Type the passage; your car speeds up as you type correctly. Race three rivals and your own best; each win moves you up to a level with faster rivals.',
    englishSkill: 'Typing long text at a steady speed',
    icon: 'car',
  },
  {
    id: 'typing-defense',
    title: 'ምሽጉን ጠብቅ',
    englishTitle: 'Typing Defense',
    description: 'ቃላት ወደ ምሽግዎ ይጓዛሉ። እያንዳንዱን ቃል በመተየብ ያስቁሙ። ማዕበሎቹ እየበዙ እና እየፈጠኑ ይመጣሉ፤ እያንዳንዱ ደረጃ ከበፊቱ ይከብዳል።',
    skill: 'ጫና ውስጥ ሆኖ ረጋ ብሎ መተየብ',
    englishDescription: 'Words march toward your fort. Stop each one by typing it. The waves grow bigger and faster, and every level is harder than the last.',
    englishSkill: 'Staying calm while typing under pressure',
    icon: 'castle',
  },

  {
    id: 'word-rain',
    title: 'የቃላት ዝናብ',
    englishTitle: 'Word Rain',
    description: 'ቃላት ከላይ ይዘንባሉ። መሬት ከመንካታቸው በፊት ይተይቧቸው። ዝናቡ ቀስ በቀስ ይበረታል፤ አንድ ደቂቃ ሲቆዩ ቀጣዩ ደረጃ ይከፈታል።',
    skill: 'ቃላትን በፍጥነት ማወቅ እና መተየብ',
    englishDescription: 'Words fall from the sky. Type them before they hit the ground. The rain gets heavier as you go; last a minute to open the next level.',
    englishSkill: 'Reading and typing words quickly',
    icon: 'rain',
  },
  {
    id: 'balloon-pop',
    title: 'ፊኛ ማፈንዳት',
    englishTitle: 'Balloon Pop',
    description: 'በ60 ሰከንድ ውስጥ የደረጃውን ያህል ፊኛዎች ያፈንዱ፤ እያንዳንዱ ደረጃ ብዙ ይጠይቃል። ወርቃማ ፊኛዎች ሦስት እጥፍ ነጥብ አላቸው።',
    skill: 'በጊዜ ገደብ ውስጥ ትክክለኛነት',
    englishDescription: 'Pop the level\'s number of balloons in 60 seconds; each level asks for more. Golden balloons score three times as much.',
    englishSkill: 'Accuracy against the clock',
    icon: 'balloon',
  },];

export function gameById(id: GameId): GameInfo {
  const game = GAMES.find((g) => g.id === id);
  if (!game) throw new Error(`Unknown game ${id}`);
  return game;
}

/** A game's name, description and skill in the interface language. */
export function gameText(game: GameInfo, locale: 'am' | 'en'): { title: string; description: string; skill: string } {
  return locale === 'en'
    ? { title: game.englishTitle, description: game.englishDescription, skill: game.englishSkill }
    : { title: game.title, description: game.description, skill: game.skill };
}
