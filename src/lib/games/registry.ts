export type GameId = 'car-race' | 'word-rain' | 'balloon-pop' | 'typing-defense';

export interface GameInfo {
  id: GameId;
  title: string;
  englishTitle: string;
  description: string;
  /** What the game trains, shown on its card. */
  skill: string;
  emoji: string;
}

export const GAMES: GameInfo[] = [
  {
    id: 'car-race',
    title: 'የመኪና ውድድር',
    englishTitle: 'Car Race',
    description: 'አንቀጹን ይተይቡ፤ መኪናዎ በትክክል በሚተይቡት መጠን ይፈጥናል። ከሦስት ተወዳዳሪዎች እና ከራስዎ ምርጥ ውጤት ጋር ይወዳደሩ።',
    skill: 'ረጅም ጽሑፍ በቋሚ ፍጥነት መተየብ',
    emoji: '🏎️',
  },
  {
    id: 'word-rain',
    title: 'የቃላት ዝናብ',
    englishTitle: 'Word Rain',
    description: 'ቃላት ከላይ ይዘንባሉ። መሬት ከመንካታቸው በፊት ይተይቧቸው። ዝናቡ ቀስ በቀስ ይበረታል።',
    skill: 'ቃላትን በፍጥነት ማወቅ እና መተየብ',
    emoji: '🌧️',
  },
  {
    id: 'balloon-pop',
    title: 'ፊኛ ማፈንዳት',
    englishTitle: 'Balloon Pop',
    description: 'በ60 ሰከንድ ውስጥ በተቻለ መጠን ብዙ ፊኛዎችን ያፈንዱ። ወርቃማ ፊኛዎች ሦስት እጥፍ ነጥብ አላቸው።',
    skill: 'በጊዜ ገደብ ውስጥ ትክክለኛነት',
    emoji: '🎈',
  },
  {
    id: 'typing-defense',
    title: 'ምሽጉን ጠብቅ',
    englishTitle: 'Typing Defense',
    description: 'ቃላት ወደ ምሽግዎ ይጓዛሉ። እያንዳንዱን ቃል በመተየብ ያስቁሙ። ማዕበሎቹ እየበዙ እና እየፈጠኑ ይመጣሉ።',
    skill: 'ጫና ውስጥ ሆኖ ረጋ ብሎ መተየብ',
    emoji: '🏰',
  },
];

export function gameById(id: GameId): GameInfo {
  const game = GAMES.find((g) => g.id === id);
  if (!game) throw new Error(`Unknown game ${id}`);
  return game;
}
