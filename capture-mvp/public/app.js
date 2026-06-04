const demoBusinessId = '6a214a831bc4a45c991ba6ef';

const state = {
  businesses: [],
  calls: [],
  selectedBusinessId: demoBusinessId,
  latestCallId: '',
  latestInviteeUri: 'https://api.calendly.com/invitees/demo-ui-invitee',
  latestEventUri: 'https://api.calendly.com/scheduled_events/demo-ui-event'
};

const elements = {
  healthBadge: document.querySelector('#healthBadge'),
  refreshBtn: document.querySelector('#refreshBtn'),
  businessSelect: document.querySelector('#businessSelect'),
  businessCount: document.querySelector('#businessCount'),
  businessDetails: document.querySelector('#businessDetails'),
  normalCallBtn: document.querySelector('#normalCallBtn'),
  emergencyCallBtn: document.querySelector('#emergencyCallBtn'),
  bookCallBtn: document.querySelector('#bookCallBtn'),
  cancelBookingBtn: document.querySelector('#cancelBookingBtn'),
  lastWebhookStatus: document.querySelector('#lastWebhookStatus'),
  payloadEditor: document.querySelector('#payloadEditor'),
  responseViewer: document.querySelector('#responseViewer'),
  loadCallsBtn: document.querySelector('#loadCallsBtn'),
  callCount: document.querySelector('#callCount'),
  callsTableBody: document.querySelector('#callsTableBody'),
  metricTotalCalls: document.querySelector('#metricTotalCalls'),
  metricLeads: document.querySelector('#metricLeads'),
  metricLinks: document.querySelector('#metricLinks'),
  metricBookings: document.querySelector('#metricBookings'),
  metricEmergencies: document.querySelector('#metricEmergencies'),
  metricCanceled: document.querySelector('#metricCanceled')
};

function selectedBusinessId() {
  return elements.businessSelect.value || state.selectedBusinessId || demoBusinessId;
}

function selectedBusinessName() {
  const business = state.businesses.find((item) => item._id === selectedBusinessId());
  return business?.businessName || 'RapidFix Plumbing';
}

function normalPayload() {
  return {
    call: {
      id: `ui-normal-${Date.now()}`,
      metadata: { businessId: selectedBusinessId() },
      customer: { name: 'John Smith', number: '+15551234567' }
    },
    analysis: {
      summary: 'Caller has a leak under kitchen sink and wants the next available appointment.',
      structuredData: {
        callerName: 'John Smith',
        callerPhone: '+15551234567',
        serviceType: 'Leak Repair',
        intent: 'booking',
        urgency: 'high',
        location: 'Brooklyn',
        preferredTime: 'Tomorrow afternoon'
      }
    },
    transcript:
      'Caller said there is a leak under the kitchen sink. They want an appointment tomorrow afternoon.',
    recordingUrl: 'https://example.com/recordings/ui-normal.mp3'
  };
}

function emergencyPayload() {
  return {
    call: {
      id: `ui-emergency-${Date.now()}`,
      metadata: { businessId: selectedBusinessId() },
      customer: { name: 'Sarah', number: '+15550001111' }
    },
    analysis: {
      summary: 'Pipe burst and basement flooding at 91 Oak Street.',
      structuredData: {
        callerName: 'Sarah',
        callerPhone: '+15550001111',
        serviceType: 'Leak Repair',
        intent: 'emergency',
        urgency: 'emergency',
        location: '91 Oak Street',
        preferredTime: 'Immediate'
      }
    },
    transcript: 'Caller said a pipe burst and the basement is flooding with water everywhere.',
    recordingUrl: 'https://example.com/recordings/ui-emergency.mp3'
  };
}

function bookingPayload(status) {
  return {
    event: status === 'booked' ? 'invitee.created' : 'invitee.canceled',
    payload: {
      uri: state.latestInviteeUri,
      name: 'John Smith',
      email: 'john.smith@example.com',
      tracking: {
        utm_content: state.latestCallId,
        utm_source: selectedBusinessId()
      },
      scheduled_event: {
        uri: state.latestEventUri,
        name: 'Leak Repair',
        start_time: new Date(Date.now() + 86400000).toISOString()
      }
    }
  };
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(body.message || `HTTP ${response.status}`);
  }

  return body;
}

function setHealth(ok) {
  elements.healthBadge.textContent = ok ? 'Online' : 'Offline';
  elements.healthBadge.classList.toggle('ok', ok);
  elements.healthBadge.classList.toggle('error', !ok);
}

function setResponse(data) {
  elements.responseViewer.textContent = JSON.stringify(data, null, 2);
}

function setStatus(message) {
  elements.lastWebhookStatus.textContent = message;
}

async function loadHealth() {
  try {
    await api('/health');
    setHealth(true);
  } catch {
    setHealth(false);
  }
}

async function loadSummary() {
  const { summary } = await api('/api/dashboard/summary');
  elements.metricTotalCalls.textContent = summary.totalCalls;
  elements.metricLeads.textContent = summary.leadsCaptured;
  elements.metricLinks.textContent = summary.bookingLinksSent;
  elements.metricBookings.textContent = summary.bookingsCompleted;
  elements.metricEmergencies.textContent = summary.emergencyCalls;
  elements.metricCanceled.textContent = summary.canceledBookings;
}

async function loadBusinesses() {
  const { businesses } = await api('/api/businesses');
  state.businesses = businesses;
  elements.businessCount.textContent = `${businesses.length} records`;
  elements.businessSelect.innerHTML = '';

  for (const business of businesses) {
    const option = document.createElement('option');
    option.value = business._id;
    option.textContent = business.businessName;
    elements.businessSelect.appendChild(option);
  }

  if (businesses.length > 0) {
    const selected =
      businesses.find((business) => business._id === state.selectedBusinessId) || businesses[0];
    state.selectedBusinessId = selected._id;
    elements.businessSelect.value = selected._id;
    renderBusinessDetails(selected);
  } else {
    elements.businessDetails.textContent = 'No business records found.';
  }
}

function renderBusinessDetails(business) {
  const services = (business.services || []).map((service) => service.name).join(', ');
  elements.businessDetails.innerHTML = [
    `<strong>${escapeHtml(business.businessName)}</strong>`,
    `Owner: ${escapeHtml(business.ownerName)}`,
    `Phone: ${escapeHtml(business.ownerPhone)}`,
    `Email: ${escapeHtml(business.ownerEmail)}`,
    `Industry: ${escapeHtml(business.industry)}`,
    `Services: ${escapeHtml(services || 'None')}`,
    `Default link: ${escapeHtml(business.defaultCalendlyLink)}`
  ]
    .map((line) => `<div>${line}</div>`)
    .join('');
}

async function loadCalls() {
  const { calls } = await api('/api/calls');
  state.calls = calls;
  elements.callCount.textContent = `${calls.length} records`;
  elements.callsTableBody.innerHTML = '';

  for (const call of calls.slice(0, 50)) {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(call.callerName || 'Unknown')}</td>
      <td>${escapeHtml(call.callerPhone || '')}</td>
      <td>${escapeHtml(call.serviceType || '')}</td>
      <td><span class="pill">${escapeHtml(call.intent)}</span></td>
      <td><span class="pill ${escapeHtml(call.urgency)}">${escapeHtml(call.urgency)}</span></td>
      <td><span class="pill ${escapeHtml(call.bookingStatus)}">${escapeHtml(call.bookingStatus)}</span></td>
      <td>${new Date(call.createdAt).toLocaleString()}</td>
    `;
    elements.callsTableBody.appendChild(row);
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

async function refreshAll() {
  await loadHealth();
  await Promise.all([loadSummary(), loadBusinesses(), loadCalls()]);
}

async function sendVapiPayload(payload) {
  elements.payloadEditor.value = JSON.stringify(payload, null, 2);
  setStatus('Sending');
  const response = await api('/api/webhooks/vapi/call-ended', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  state.latestCallId = response.callId;
  setResponse(response);
  setStatus(response.emergency ? 'Emergency captured' : 'Lead captured');
  await Promise.all([loadSummary(), loadCalls()]);
}

async function sendCalendlyPayload(status) {
  if (!state.latestCallId) {
    const latest = state.calls[0];
    state.latestCallId = latest?._id || '';
  }

  if (!state.latestCallId) {
    setStatus('No call selected');
    setResponse({ success: false, message: 'Send a Vapi call first.' });
    return;
  }

  const payload = bookingPayload(status);
  elements.payloadEditor.value = JSON.stringify(payload, null, 2);
  setStatus(status === 'booked' ? 'Booking' : 'Canceling');
  const response = await api('/api/webhooks/calendly', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  setResponse(response);
  setStatus(status === 'booked' ? 'Booking saved' : 'Booking canceled');
  await Promise.all([loadSummary(), loadCalls()]);
}

elements.refreshBtn.addEventListener('click', () => {
  refreshAll().catch((error) => setResponse({ success: false, message: error.message }));
});

elements.loadCallsBtn.addEventListener('click', () => {
  loadCalls().catch((error) => setResponse({ success: false, message: error.message }));
});

elements.businessSelect.addEventListener('change', () => {
  state.selectedBusinessId = selectedBusinessId();
  const business = state.businesses.find((item) => item._id === state.selectedBusinessId);
  if (business) {
    renderBusinessDetails(business);
  }
  elements.payloadEditor.value = JSON.stringify(normalPayload(), null, 2);
});

elements.normalCallBtn.addEventListener('click', () => {
  sendVapiPayload(normalPayload()).catch((error) => {
    setStatus('Failed');
    setResponse({ success: false, message: error.message });
  });
});

elements.emergencyCallBtn.addEventListener('click', () => {
  sendVapiPayload(emergencyPayload()).catch((error) => {
    setStatus('Failed');
    setResponse({ success: false, message: error.message });
  });
});

elements.bookCallBtn.addEventListener('click', () => {
  sendCalendlyPayload('booked').catch((error) => {
    setStatus('Failed');
    setResponse({ success: false, message: error.message });
  });
});

elements.cancelBookingBtn.addEventListener('click', () => {
  sendCalendlyPayload('canceled').catch((error) => {
    setStatus('Failed');
    setResponse({ success: false, message: error.message });
  });
});

elements.payloadEditor.value = JSON.stringify(normalPayload(), null, 2);

refreshAll()
  .then(() => {
    setResponse({
      success: true,
      business: selectedBusinessName(),
      endpoint: '/api/webhooks/vapi/call-ended'
    });
  })
  .catch((error) => {
    setHealth(false);
    setResponse({ success: false, message: error.message });
  });
