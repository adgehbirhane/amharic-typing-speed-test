import typingTexts from '@/data/typing-texts.json';

interface TypingText {
  id: string;
  text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  language: 'amharic' | 'english';
  author?: string;
}

interface DifficultyTexts {
  easy: TypingText[];
  medium: TypingText[];
  hard: TypingText[];
}

interface ModeTexts {
  time: DifficultyTexts;
  words: DifficultyTexts;
  quote: DifficultyTexts;
  zen: TypingText[];
}

interface TypingTextsData {
  amharic: ModeTexts;
  english: ModeTexts;
}

const typedTexts = typingTexts as TypingTextsData;

/**
 * Get random text from a specific category and difficulty
 */
function getRandomText(texts: TypingText[]): TypingText {
  if (texts.length === 0) {
    throw new Error('No texts available for the specified criteria');
  }
  const randomIndex = Math.floor(Math.random() * texts.length);
  return texts[randomIndex];
}

/**
 * Generate text for word-based tests
 */
export function generateWordText(
  wordCount: number,
  difficulty: 'easy' | 'medium' | 'hard',
  language: 'amharic' | 'english' = 'amharic'
): string {
  const texts = typedTexts[language].words[difficulty];
  if (!texts || texts.length === 0) {
    // Fallback to easy if difficulty not found
    return generateWordText(wordCount, 'easy', language);
  }

  const selectedText = getRandomText(texts);
  const words = selectedText.text.split(' ').filter((word: string) => word.trim().length > 0);

  // If we need more words than available, repeat the text
  if (words.length < wordCount) {
    let combinedWords: string[] = [];
    while (combinedWords.length < wordCount) {
      combinedWords = combinedWords.concat(words);
    }
    return combinedWords.slice(0, wordCount).join(' ');
  }

  return words.slice(0, wordCount).join(' ');
}

/**
 * Generate time-based text
 */
export function generateTimeText(
  difficulty: 'easy' | 'medium' | 'hard',
  language: 'amharic' | 'english' = 'amharic'
): string {
  const texts = typedTexts[language].time[difficulty];
  if (!texts || texts.length === 0) {
    // Fallback to easy if difficulty not found
    return generateTimeText('easy', language);
  }

  const selectedText = getRandomText(texts);
  return selectedText.text;
}

/**
 * Generate quote-style text
 */
export function generateQuoteText(
  difficulty: 'easy' | 'medium' | 'hard',
  language: 'amharic' | 'english' = 'amharic'
): string {
  const texts = typedTexts[language].quote[difficulty];
  if (!texts || texts.length === 0) {
    // Fallback to easy if difficulty not found
    return generateQuoteText('easy', language);
  }

  const selectedText = getRandomText(texts);
  return selectedText.text;
}

/**
 * Generate zen mode text
 */
export function generateZenText(language: 'amharic' | 'english' = 'amharic'): string {
  const zenTexts = typedTexts[language].zen;
  if (!zenTexts || zenTexts.length === 0) {
    // Fallback to time text
    return generateTimeText('medium', language);
  }

  const selectedText = getRandomText(zenTexts);
  return selectedText.text;
}

/**
 * Main text generator function
 */
export function generateText(
  mode: 'time' | 'words' | 'quote' | 'zen',
  difficulty: 'easy' | 'medium' | 'hard',
  wordCount?: number,
  language: 'amharic' | 'english' = 'amharic'
): string {
  try {
    switch (mode) {
      case 'time':
        return generateTimeText(difficulty, language);
      case 'words':
        return generateWordText(wordCount || 25, difficulty, language);
      case 'quote':
        return generateQuoteText(difficulty, language);
      case 'zen':
        return generateZenText(language);
      default:
        return generateTimeText(difficulty, language);
    }
  } catch (error) {
    console.error('Error generating text:', error);
    // Ultimate fallback
    return 'ሰላም ነው። ዛሬ ቆንጆ ቀን ነው። ወደ ቤት እሄዳለሁ። ከዚያ ምግብ እበላለሁ።';
  }
}
