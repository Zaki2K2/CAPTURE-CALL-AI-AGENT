import { detectEmergency } from '../src/services/emergencyDetectionService';
import { rapidFixPlumbingDemoBusiness } from '../src/seeds/demoBusiness';

describe('detectEmergency', () => {
  it('marks explicit emergency urgency as emergency', () => {
    const result = detectEmergency(rapidFixPlumbingDemoBusiness as any, {
      intent: 'booking',
      urgency: 'emergency',
      summary: 'Customer needs help.',
      service: rapidFixPlumbingDemoBusiness.services[0]
    });

    expect(result.emergency).toBe(true);
    expect(result.urgency).toBe('emergency');
  });

  it('detects emergency keywords in call text', () => {
    const result = detectEmergency(rapidFixPlumbingDemoBusiness as any, {
      intent: 'booking',
      urgency: 'normal',
      summary: 'There is flooding in the basement.',
      service: rapidFixPlumbingDemoBusiness.services[0]
    });

    expect(result.emergency).toBe(true);
    expect(result.matchedKeywords).toContain('flooding');
  });

  it('raises risky emergency-eligible service calls to high when not explicit', () => {
    const result = detectEmergency(rapidFixPlumbingDemoBusiness as any, {
      intent: 'booking',
      urgency: 'normal',
      summary: 'The leak repair feels urgent and I need someone right away.',
      service: rapidFixPlumbingDemoBusiness.services[0]
    });

    expect(result.emergency).toBe(false);
    expect(result.urgency).toBe('high');
  });
});
