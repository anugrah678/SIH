import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PrivacyFirewall } from './PrivacyFirewall';

describe('PrivacyFirewall', () => {
  it('separates private welfare support from command insight', () => {
    render(<PrivacyFirewall />);

    expect(screen.getByText('Private welfare response')).toBeVisible();
    expect(screen.getByText('Anonymized command insight')).toBeVisible();
    expect(screen.getByText('Names are never attached to a stress score.')).toBeVisible();
  });
});
