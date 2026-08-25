import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PersonnelCheckIn } from './PersonnelCheckIn';

const questions = {
  notice: 'This is not a clinical assessment.',
  scale: ['Not at all', 'A little', 'Often', 'Most days'],
  questions: [
    { id: 'rest_recovery', prompt: 'Rest prompt' },
    { id: 'energy_for_duties', prompt: 'Energy prompt' },
    { id: 'focus_during_shift', prompt: 'Focus prompt' },
    { id: 'connection_with_peers', prompt: 'Connection prompt' },
    { id: 'time_to_unwind', prompt: 'Unwind prompt' },
  ],
};

function response(body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  }));
}

describe('PersonnelCheckIn', () => {
  afterEach(() => vi.restoreAllMocks());

  it('completes the voluntary check-in without requiring escalation', async () => {
    vi.stubGlobal('fetch', vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/check-in/questions')) return response(questions);
      if (url.endsWith('/meta')) return response({ units: ['North Ridge'] });
      return response({
        id: 'CHK-DEMO',
        message: 'Supportive guidance only.',
        pipeline: ['Check-in saved privately'],
        officer_outreach_requested: false,
        synthetic_demo: true,
      });
    }));

    render(<PersonnelCheckIn />);
    fireEvent.click(await screen.findByRole('button', { name: /begin private check-in/i }));

    for (const prompt of questions.questions) {
      expect(await screen.findByText(prompt.prompt)).toBeVisible();
      fireEvent.click(screen.getByRole('button', { name: /not at all/i }));
    }

    fireEvent.click(await screen.findByRole('button', { name: /complete check-in/i }));
    await waitFor(() => expect(screen.getByText('Your check-in is complete.')).toBeVisible());
    expect(screen.getByText('Check-in saved privately')).toBeVisible();
  });
});
