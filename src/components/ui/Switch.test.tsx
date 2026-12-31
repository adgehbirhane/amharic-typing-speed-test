import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Switch } from './Switch';

function Harness({ disabled = false }: { disabled?: boolean }) {
  const [on, setOn] = useState(false);
  return <Switch label="Key sound" description="A sound for every letter." checked={on} onChange={setOn} disabled={disabled} />;
}

describe('Switch', () => {
  it('is a named switch that describes itself', () => {
    render(<Harness />);
    const sw = screen.getByRole('switch', { name: 'Key sound' });
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(sw).toHaveAccessibleDescription('A sound for every letter.');
  });

  it('turns on and off from the switch or anywhere on its row, once per click', () => {
    render(<Harness />);
    const sw = screen.getByRole('switch');
    fireEvent.click(sw);
    expect(sw.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByText('Key sound'));
    expect(sw.getAttribute('aria-checked')).toBe('false');
  });

  it('does nothing while disabled', () => {
    render(<Harness disabled />);
    fireEvent.click(screen.getByText('Key sound'));
    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe('false');
  });
});
