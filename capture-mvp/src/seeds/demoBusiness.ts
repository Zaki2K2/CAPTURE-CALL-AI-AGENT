export const rapidFixPlumbingDemoBusiness = {
  businessName: 'RapidFix Plumbing',
  ownerName: 'Jordan Miller',
  ownerPhone: '+15550101010',
  ownerEmail: 'owner@rapidfix.example',
  industry: 'Plumbing',
  businessHours: 'Monday-Friday 8:00 AM-6:00 PM, Saturday 9:00 AM-2:00 PM',
  serviceAreas: ['Springfield', 'Riverton', 'Lakeview'],
  services: [
    {
      name: 'Leak Repair',
      description: 'Leaking pipes, fixtures, and under-sink repairs.',
      calendlyLink: 'https://calendly.com/rapidfix-demo/leak-repair',
      isEmergencyEligible: true
    },
    {
      name: 'Drain Cleaning',
      description: 'Clogged drains, slow drains, and sewer line checks.',
      calendlyLink: 'https://calendly.com/rapidfix-demo/drain-cleaning',
      isEmergencyEligible: true
    },
    {
      name: 'Water Heater Repair',
      description: 'Water heater diagnosis, repair, and replacement consultations.',
      calendlyLink: 'https://calendly.com/rapidfix-demo/water-heater-repair',
      isEmergencyEligible: true
    },
    {
      name: 'General Callback',
      description: 'General plumbing questions and owner callback requests.',
      calendlyLink: 'https://calendly.com/rapidfix-demo/general-callback',
      isEmergencyEligible: false
    }
  ],
  emergencyKeywords: ['pipe burst', 'flooding', 'gas smell', 'water everywhere', 'sewage backup'],
  defaultCalendlyLink: 'https://calendly.com/rapidfix-demo/general-callback',
  status: 'active'
};
