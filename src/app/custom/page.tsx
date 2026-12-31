import type { Metadata } from 'next';
import { CustomTextPage } from '@/components/typing/CustomTextPage';

export const metadata: Metadata = {
  title: 'የራስዎ ጽሑፍ',
  description: 'Type your own Amharic or English text: paste any passage and practise it.',
};

export default function Page() {
  return <CustomTextPage />;
}
