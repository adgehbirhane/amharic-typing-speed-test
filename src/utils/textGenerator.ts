import { AMHARIC_TEXT_SAMPLES } from '@/lib/constants';

/**
 * Generate text for word-based tests by combining multiple samples
 */
export function generateWordBasedText(
  wordCount: number,
  difficulty: 'easy' | 'medium' | 'hard'
): string {
  // Filter samples by difficulty
  const filteredSamples = AMHARIC_TEXT_SAMPLES.filter(
    sample => sample.difficulty === difficulty
  );
  
  if (filteredSamples.length === 0) {
    // Fallback to any difficulty if none found
    return AMHARIC_TEXT_SAMPLES[0].text;
  }
  
  // For Amharic, we'll approximate words by character groups
  // Since Amharic doesn't use spaces between words like English,
  // we'll use a different approach
  const targetCharacters = wordCount * 8; // Approximate 8 characters per "word"
  
  let combinedText = '';
  let attempts = 0;
  const maxAttempts = 10;
  
  while (combinedText.length < targetCharacters && attempts < maxAttempts) {
    const randomSample = filteredSamples[Math.floor(Math.random() * filteredSamples.length)];
    
    if (combinedText.length === 0) {
      combinedText = randomSample.text;
    } else {
      // Add a space and continue with next sample
      combinedText += ' ' + randomSample.text;
    }
    
    attempts++;
  }
  
  // Trim to approximate word count
  if (combinedText.length > targetCharacters) {
    // Find a good breaking point (preferably at a space or punctuation)
    let breakPoint = targetCharacters;
    const searchRange = Math.min(20, combinedText.length - targetCharacters);
    
    for (let i = 0; i < searchRange; i++) {
      const char = combinedText[targetCharacters + i];
      if (char === ' ' || char === '።' || char === '፣' || char === '፤') {
        breakPoint = targetCharacters + i;
        break;
      }
    }
    
    combinedText = combinedText.substring(0, breakPoint);
  }
  
  return combinedText.trim();
}

/**
 * Generate quote-style text (longer, more coherent passages)
 */
export function generateQuoteText(difficulty: 'easy' | 'medium' | 'hard'): string {
  const filteredSamples = AMHARIC_TEXT_SAMPLES.filter(
    sample => sample.difficulty === difficulty
  );
  
  if (filteredSamples.length === 0) {
    return AMHARIC_TEXT_SAMPLES[0].text;
  }
  
  // For quotes, we want longer, more coherent text
  // Prefer hard difficulty samples as they tend to be longer
  const quoteSamples = filteredSamples.filter(sample => 
    sample.text.length > 100 // Longer samples for quotes
  );
  
  const samples = quoteSamples.length > 0 ? quoteSamples : filteredSamples;
  const randomSample = samples[Math.floor(Math.random() * samples.length)];
  
  return randomSample.text;
}

/**
 * Generate zen mode text (infinite, flowing text)
 */
export function generateZenText(difficulty: 'easy' | 'medium' | 'hard'): string {
  // For zen mode, we'll start with a base text that can be extended
  const filteredSamples = AMHARIC_TEXT_SAMPLES.filter(
    sample => sample.difficulty === difficulty
  );
  
  if (filteredSamples.length === 0) {
    return AMHARIC_TEXT_SAMPLES[0].text;
  }
  
  // Start with a random sample
  const randomSample = filteredSamples[Math.floor(Math.random() * filteredSamples.length)];
  return randomSample.text;
}

/**
 * Get text based on test mode and configuration
 */
export function getTestText(
  mode: 'time' | 'words' | 'quote' | 'zen',
  difficulty: 'easy' | 'medium' | 'hard',
  wordCount?: number
): string {
  switch (mode) {
    case 'words':
      return generateWordBasedText(wordCount || 25, difficulty);
    case 'quote':
      return generateQuoteText(difficulty);
    case 'zen':
      return generateZenText(difficulty);
    case 'time':
    default:
      // For time mode, use standard random selection
      const filteredSamples = AMHARIC_TEXT_SAMPLES.filter(
        sample => sample.difficulty === difficulty
      );
      
      if (filteredSamples.length === 0) {
        return AMHARIC_TEXT_SAMPLES[0].text;
      }
      
      const randomSample = filteredSamples[Math.floor(Math.random() * filteredSamples.length)];
      return randomSample.text;
  }
}
