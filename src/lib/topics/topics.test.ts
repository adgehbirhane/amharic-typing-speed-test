import { describe, expect, it } from 'vitest';
import { isTopicId, topicApplies, topicText, TOPIC_PASSAGES, TOPICS } from './texts';


describe('topic texts', () => {
  it('has passages for every topic, in Amharic script with single spaces', () => {
    for (const topic of TOPICS) {
      if (topic.id === 'general') continue;
      const passages = TOPIC_PASSAGES[topic.id];
      expect(passages.length).toBeGreaterThanOrEqual(5);
      for (const p of passages) {
        expect(p).toBe(p.trim());
        expect(p).not.toMatch(/\s{2,}/);
        const letters = [...p].filter((c) => !/[\s።፣፤፡]/.test(c));
        expect(letters.every((c) => c.codePointAt(0)! >= 0x1200 && c.codePointAt(0)! <= 0x139f)).toBe(true);
      }
    }
  });

  it('joins different passages and avoids the one just typed', () => {
    const pool = TOPIC_PASSAGES.proverbs;
    const text = topicText('proverbs', 3, () => 0);
    expect(new Set(pool.filter((p) => text.includes(p))).size).toBe(3);
    const next = topicText('proverbs', 1, () => 0, `x ${pool[0]}`);
    expect(next).not.toBe(pool[0]);
  });

  it('applies only to Amharic passage tests', () => {
    expect(topicApplies('amharic', 'time')).toBe(true);
    expect(topicApplies('amharic', 'quote')).toBe(true);
    expect(topicApplies('amharic', 'words')).toBe(false);
    expect(topicApplies('english', 'time')).toBe(false);
    expect(isTopicId('news')).toBe(true);
    expect(isTopicId('sports')).toBe(false);
  });
});
