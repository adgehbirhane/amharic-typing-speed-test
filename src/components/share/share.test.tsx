import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { cardChips, ShareImageButton } from './ShareImageButton';
import { addHistory, recordActivity } from '@/lib/storage';

vi.mock('@/lib/shareCard', () => ({
  loadCardFont: () => Promise.resolve(),
  drawShareCard: () => {},
  cardToBlob: () => Promise.resolve(new Blob(['png'], { type: 'image/png' })),
}));

const data = () => ({
  headline: 'ጊዜ · 30ሰ',
  main: { value: '30', label: 'ቃላት በደቂቃ' },
  second: { value: '95%', label: 'ትክክለኛነት' },
  chips: [],
  url: 'typeamharic.netlify.app',
});

describe('share image button', () => {
  it('shows a preview and downloads the card', async () => {
    HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,AAAA';
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<ShareImageButton getData={data} />);
    fireEvent.click(screen.getByRole('button', { name: /ምስል አጋራ/ }));
    expect(await screen.findByTestId('share-preview')).toHaveAttribute('src', 'data:image/png;base64,AAAA');
    fireEvent.click(screen.getByRole('button', { name: /አውርድ/ }));
    expect(click).toHaveBeenCalled();
    expect(screen.getByText('ምስሉ ወርዷል')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    await act(async () => {});
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('puts level, streak and date on the card', () => {
    addHistory({ mode: 'time', length: 60, language: 'amharic', wpm: 30, accuracy: 100, elapsedMs: 60000 });
    recordActivity(60);
    const chips = cardChips();
    expect(chips[0]).toBe('ደረጃ 1');
    expect(chips[1]).toBe('1 ቀን በተከታታይ');
    expect(chips).toHaveLength(3);
  });
});
