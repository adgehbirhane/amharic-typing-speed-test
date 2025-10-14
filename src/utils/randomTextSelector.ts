// import { AMHARIC_TEXT_SAMPLES } from '@/lib/constants';
// import { AmharicTextSample } from '@/types/typing';

// /**
//  * Select a random Amharic text sample based on difficulty
//  */
// export function selectRandomText(difficulty: 'easy' | 'medium' | 'hard'): AmharicTextSample {
//   const samples = AMHARIC_TEXT_SAMPLES.filter(sample => sample.difficulty === difficulty);
  
//   if (samples.length === 0) {
//     // Fallback to any sample if no samples found for difficulty
//     const randomIndex = Math.floor(Math.random() * AMHARIC_TEXT_SAMPLES.length);
//     return AMHARIC_TEXT_SAMPLES[randomIndex];
//   }
  
//   const randomIndex = Math.floor(Math.random() * samples.length);
//   return samples[randomIndex];
// }

// /**
//  * Select a random text sample from all available samples
//  */
// export function selectRandomTextFromAll(): AmharicTextSample {
//   const randomIndex = Math.floor(Math.random() * AMHARIC_TEXT_SAMPLES.length);
//   return AMHARIC_TEXT_SAMPLES[randomIndex];
// }

// /**
//  * Get text samples by category
//  */
// export function getTextSamplesByCategory(category: string): AmharicTextSample[] {
//   return AMHARIC_TEXT_SAMPLES.filter(sample => sample.category === category);
// }

// /**
//  * Get all available categories
//  */
// export function getAllCategories(): string[] {
//   const categories = new Set(AMHARIC_TEXT_SAMPLES.map(sample => sample.category));
//   return Array.from(categories);
// }

// /**
//  * Get text samples by difficulty
//  */
// export function getTextSamplesByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): AmharicTextSample[] {
//   return AMHARIC_TEXT_SAMPLES.filter(sample => sample.difficulty === difficulty);
// }
