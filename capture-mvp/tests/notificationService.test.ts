import { buildNotificationMessages } from '../src/services/notificationService';

describe('buildNotificationMessages', () => {
  it('builds normal caller and owner messages with a booking link', () => {
    const messages = buildNotificationMessages({
      businessName: 'RapidFix Plumbing',
      callerName: 'John Smith',
      callerPhone: '+15551234567',
      serviceType: 'Leak Repair',
      intent: 'booking',
      urgency: 'high',
      location: 'Brooklyn',
      summary: 'Caller has a leak under kitchen sink.',
      calendlyLink: 'https://calendly.com/rapidfix-demo/leak-repair',
      emergency: false
    });

    expect(messages.messageToCaller).toContain('Hi John Smith');
    expect(messages.messageToCaller).toContain('https://calendly.com/rapidfix-demo/leak-repair');
    expect(messages.messageToOwner).toContain('New CAPTURE lead for RapidFix Plumbing.');
    expect(messages.messageToOwner).toContain('Action: Booking link sent.');
  });

  it('builds an emergency owner message', () => {
    const messages = buildNotificationMessages({
      businessName: 'RapidFix Plumbing',
      callerName: 'Sarah',
      callerPhone: '+15550001111',
      serviceType: 'Leak Repair',
      intent: 'emergency',
      urgency: 'emergency',
      location: '91 Oak Street',
      summary: 'Pipe burst and basement flooding.',
      calendlyLink: '',
      emergency: true
    });

    expect(messages.emergencyMessageToOwner).toContain('URGENT CAPTURE CALL for RapidFix Plumbing.');
    expect(messages.emergencyMessageToOwner).toContain('Action: Call back immediately.');
    expect(messages.messageToCaller).toContain('received your urgent request');
  });
});
