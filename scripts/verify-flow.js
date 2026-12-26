const API_URL = (process.env.API_URL || 'http://localhost:3000').replace(/\/+$/, '');
const DAY_MS = 24 * 60 * 60 * 1000;
const stamp = Date.now();

const results = [];

function check(name, condition, detail = '') {
  results.push({ name, ok: Boolean(condition), detail });
  const marker = condition ? 'PASS' : 'FAIL';
  console.log(`[${marker}] ${name}${detail ? ` - ${detail}` : ''}`);
  if (!condition) {
    throw new Error(`Check failed: ${name}${detail ? ` (${detail})` : ''}`);
  }
}

async function request(path, { method = 'GET', body, token, expectStatus } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (expectStatus && response.status !== expectStatus) {
    throw new Error(`${method} ${path} expected ${expectStatus} but got ${response.status}: ${text}`);
  }
  if (!expectStatus && !response.ok) {
    throw new Error(`${method} ${path} failed with ${response.status}: ${text}`);
  }

  return { status: response.status, data };
}

async function run() {
  console.log(`Verifying Freight Quote Platform API at ${API_URL}\n`);

  const { data: info } = await request('/');
  check('Service info endpoint responds', info?.name === 'Freight Quote Platform API', info?.name);

  const { data: health } = await request('/health');
  check('Health endpoint responds', health?.status === 'ok');

  const shipper = {
    email: `shipper.${stamp}@example.com`,
    password: 'demo-password-123',
    role: 'SHIPPER',
    name: 'Alex Morgan',
    companyName: 'Blue Harbor Imports',
  };
  const forwarder = {
    email: `forwarder.${stamp}@example.com`,
    password: 'demo-password-123',
    role: 'FORWARDER',
    name: 'Jordan Lee',
    companyName: 'Summit Freight Lines',
  };

  await request('/auth/register', { method: 'POST', body: shipper, expectStatus: 201 });
  await request('/auth/register', { method: 'POST', body: forwarder, expectStatus: 201 });
  await request('/auth/register', { method: 'POST', body: shipper, expectStatus: 409 });
  await request('/auth/register', {
    method: 'POST',
    body: { ...shipper, email: `admin.${stamp}@example.com`, role: 'ADMIN' },
    expectStatus: 400,
  });
  check('Registration, duplicate detection and role restriction work', true);

  await request('/auth/login', {
    method: 'POST',
    body: { email: shipper.email, password: 'wrong-password' },
    expectStatus: 401,
  });

  const shipperLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: shipper.email, password: shipper.password },
  });
  const forwarderLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: forwarder.email, password: forwarder.password },
  });
  const shipperToken = shipperLogin.data.accessToken;
  const forwarderToken = forwarderLogin.data.accessToken;
  check('Login returns JWT access tokens', Boolean(shipperToken && forwarderToken));

  const { data: profile } = await request('/users/me', { token: shipperToken });
  check('Profile endpoint returns the current user without password hash', profile.email === shipper.email && !('passwordHash' in profile));

  const updatedProfile = await request('/users/me', {
    method: 'PATCH',
    token: shipperToken,
    body: { companyName: 'Blue Harbor Imports Ltd.' },
  });
  check('Profile update persists', updatedProfile.data.companyName === 'Blue Harbor Imports Ltd.');

  await request('/users/admin', { token: shipperToken, expectStatus: 403 });
  check('Admin endpoint rejects non-admin users', true);

  const { data: createdRequest } = await request('/shipments/requests', {
    method: 'POST',
    token: shipperToken,
    body: {
      origin: 'Singapore',
      destination: 'Rotterdam',
      preferredDate: new Date(Date.now() + 14 * DAY_MS).toISOString(),
      cargoDetails: { type: 'Electronics', weight: 5000, volume: 20 },
    },
  });
  check('Shipper creates a shipment request', createdRequest.status === 'OPEN' && Boolean(createdRequest.id));

  await request('/shipments/requests', {
    method: 'POST',
    token: forwarderToken,
    body: { origin: 'A', destination: 'B', preferredDate: new Date().toISOString(), cargoDetails: {} },
    expectStatus: 403,
  });
  check('Forwarders cannot create shipment requests', true);

  const { data: forwarderView } = await request('/shipments/requests', { token: forwarderToken });
  check('Forwarder sees the open request', forwarderView.some((item) => item.id === createdRequest.id));

  const quoteBody = {
    requestId: createdRequest.id,
    price: 4200,
    currency: 'USD',
    transitTime: '18 days',
    validUntil: new Date(Date.now() + 7 * DAY_MS).toISOString(),
  };
  const { data: quote } = await request('/quotes', { method: 'POST', token: forwarderToken, body: quoteBody });
  check('Forwarder submits a quote', quote.status === 'OPEN' && quote.price !== undefined);

  await request('/quotes', { method: 'POST', token: forwarderToken, body: quoteBody, expectStatus: 400 });
  check('Duplicate open quote from the same forwarder is rejected', true);

  await request('/quotes', { method: 'POST', token: shipperToken, body: quoteBody, expectStatus: 403 });
  check('Shippers cannot submit quotes', true);

  const { data: quotes } = await request(`/quotes/request/${createdRequest.id}`, { token: shipperToken });
  check('Shipper lists quotes for the request', quotes.some((item) => item.id === quote.id));

  await request(`/quotes/${quote.id}/status`, {
    method: 'PATCH',
    token: forwarderToken,
    body: { status: 'ACCEPTED' },
    expectStatus: 403,
  });
  check('Forwarders cannot accept quotes', true);

  const { data: accepted } = await request(`/quotes/${quote.id}/status`, {
    method: 'PATCH',
    token: shipperToken,
    body: { status: 'ACCEPTED' },
  });
  check('Shipper accepts the quote and a shipment is booked', accepted.status === 'ACCEPTED' && Boolean(accepted.shipmentId));

  const { data: details } = await request(`/shipments/requests/${createdRequest.id}`, { token: shipperToken });
  check('Request is BOOKED and linked to the shipment', details.status === 'BOOKED' && details.shipment?.id === accepted.shipmentId);

  await request(`/shipments/${accepted.shipmentId}/tracking`, {
    method: 'POST',
    token: shipperToken,
    body: { status: 'In Transit' },
    expectStatus: 403,
  });
  check('Shippers cannot post tracking updates', true);

  await request(`/shipments/${accepted.shipmentId}/tracking`, {
    method: 'POST',
    token: forwarderToken,
    body: { status: 'Shipment Received', location: 'Singapore', notes: 'Cargo received at origin port.' },
  });
  await request(`/shipments/${accepted.shipmentId}/tracking`, {
    method: 'POST',
    token: forwarderToken,
    body: { status: 'In Transit', location: 'Indian Ocean', notes: 'Vessel departed Singapore.' },
  });

  const { data: trackingHistory } = await request(`/shipments/${accepted.shipmentId}/tracking`, { token: shipperToken });
  check('Shipper reads tracking history', trackingHistory.length === 2 && trackingHistory[0].status === 'In Transit');

  const { data: refreshed } = await request(`/shipments/requests/${createdRequest.id}`, { token: shipperToken });
  check('Shipment current status follows the latest tracking update', refreshed.shipment?.currentStatus === 'In Transit');

  await request(`/shipments/requests/${createdRequest.id}/cancel`, { method: 'PATCH', token: shipperToken, expectStatus: 400 });
  check('Booked requests cannot be cancelled', true);

  console.log(`\nAll ${results.length} checks passed.`);
}

run().catch((error) => {
  console.error(`\nVerification failed: ${error.message}`);
  process.exit(1);
});
