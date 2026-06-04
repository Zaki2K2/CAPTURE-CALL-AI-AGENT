import { BusinessDocument } from '../models/Business';
import { ServiceConfig } from '../types/domain';
import { normalizeText } from '../utils/normalize';

export interface CalendlySelection {
  calendlyLink: string;
  matchedService?: ServiceConfig;
  reason: 'service_match' | 'default' | 'emergency_escalation';
}

export function findMatchingService(
  business: Pick<BusinessDocument, 'services'>,
  serviceType: string
): ServiceConfig | undefined {
  const requested = normalizeText(serviceType);
  if (!requested) {
    return undefined;
  }

  return (business.services as ServiceConfig[]).find((service) => {
    const name = normalizeText(service.name);
    return name === requested || requested.includes(name) || name.includes(requested);
  });
}

export function selectCalendlyLink(
  business: Pick<BusinessDocument, 'services' | 'defaultCalendlyLink'>,
  serviceType: string,
  emergency: boolean
): CalendlySelection {
  const matchedService = findMatchingService(business, serviceType);

  if (emergency) {
    return {
      calendlyLink: '',
      matchedService,
      reason: 'emergency_escalation'
    };
  }

  if (matchedService?.calendlyLink) {
    return {
      calendlyLink: matchedService.calendlyLink,
      matchedService,
      reason: 'service_match'
    };
  }

  return {
    calendlyLink: business.defaultCalendlyLink,
    reason: 'default'
  };
}
