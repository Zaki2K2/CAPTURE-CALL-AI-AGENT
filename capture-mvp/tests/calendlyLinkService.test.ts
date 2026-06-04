import { selectCalendlyLink } from '../src/services/calendlyLinkService';
import { rapidFixPlumbingDemoBusiness } from '../src/seeds/demoBusiness';

describe('selectCalendlyLink', () => {
  it('uses a matching service Calendly link', () => {
    const result = selectCalendlyLink(rapidFixPlumbingDemoBusiness as any, 'Drain Cleaning', false);

    expect(result.reason).toBe('service_match');
    expect(result.calendlyLink).toBe('https://calendly.com/rapidfix-demo/drain-cleaning');
  });

  it('uses the default Calendly link when no service matches', () => {
    const result = selectCalendlyLink(rapidFixPlumbingDemoBusiness as any, 'Bathroom Remodel', false);

    expect(result.reason).toBe('default');
    expect(result.calendlyLink).toBe('https://calendly.com/rapidfix-demo/general-callback');
  });

  it('suppresses normal booking links during emergencies', () => {
    const result = selectCalendlyLink(rapidFixPlumbingDemoBusiness as any, 'Leak Repair', true);

    expect(result.reason).toBe('emergency_escalation');
    expect(result.calendlyLink).toBe('');
  });
});
