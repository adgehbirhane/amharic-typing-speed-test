import type { Metadata } from 'next';
import { LessonPlayer } from '@/components/lessons/LessonPlayer';

export const metadata: Metadata = {
  title: 'የፊደል ትምህርት',
  description: 'Learn to type Amharic step by step: start with a few letter families and unlock the next as you get faster and more accurate.',
};

export default function LessonsPage() {
  return <LessonPlayer />;
}
