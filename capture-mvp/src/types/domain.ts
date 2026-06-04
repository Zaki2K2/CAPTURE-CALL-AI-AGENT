export type BusinessStatus = 'active' | 'inactive';
export type CallIntent = 'booking' | 'quote' | 'faq' | 'emergency' | 'spam' | 'callback' | 'unknown';
export type CallUrgency = 'low' | 'normal' | 'high' | 'emergency';
export type BookingStatus = 'not_sent' | 'sent' | 'booked' | 'canceled';
export type CalendlyBookingStatus = 'booked' | 'canceled';

export interface ServiceConfig {
  name: string;
  description?: string;
  calendlyLink: string;
  isEmergencyEligible: boolean;
}
