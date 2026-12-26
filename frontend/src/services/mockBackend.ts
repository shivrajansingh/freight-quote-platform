import { AxiosError } from 'axios';
import type { AxiosAdapter, AxiosResponse } from 'axios';
import type {
  AdminUser,
  AuthUser,
  CargoDetails,
  CreateQuotePayload,
  CreateTrackingPayload,
  LoginResponse,
  QuoteStatus,
  RequestStatus,
  Role,
  ShipmentRequestDetails,
  ShipmentRequestSummary,
  UserStatus,
  UserSummary,
} from '../types';

export const DEMO_PASSWORD = 'demo1234';

export const DEMO_ACCOUNTS: Array<{
  role: Role;
  label: string;
  email: string;
  name: string;
}> = [
  { role: 'SHIPPER', label: 'Shipper', email: 'alex@example.com', name: 'Alex Morgan' },
  { role: 'FORWARDER', label: 'Forwarder', email: 'jordan@example.com', name: 'Jordan Lee' },
  { role: 'ADMIN', label: 'Admin', email: 'admin@example.com', name: 'Casey Rivera' },
];

const demoFlag = import.meta.env.VITE_DEMO_MODE;
const hasApiUrl = Boolean(import.meta.env.VITE_API_URL);

export const isDemoMode =
  demoFlag === 'true' || (demoFlag !== 'false' && !hasApiUrl && import.meta.env.PROD);

const STORAGE_KEY = 'freight-quote-platform-demo-db-v1';
const TOKEN_PREFIX = 'demo-token-';
const DAY_MS = 24 * 60 * 60 * 1000;

interface MockUser {
  id: string;
  email: string;
  password: string;
  role: Role;
  name: string;
  companyName?: string;
  status: UserStatus;
  createdAt: string;
}

interface MockRequest {
  id: string;
  shipperId: string;
  origin: string;
  destination: string;
  cargoDetails: CargoDetails;
  preferredDate: string;
  status: RequestStatus;
  createdAt: string;
}

interface MockQuote {
  id: string;
  requestId: string;
  forwarderId: string;
  price: number;
  currency: string;
  transitTime?: string;
  validUntil: string;
  status: QuoteStatus;
  createdAt: string;
}

interface MockShipment {
  id: string;
  requestId: string;
  quoteId: string;
  shipperId: string;
  forwarderId: string;
  currentStatus: string;
  createdAt: string;
}

interface MockTracking {
  id: string;
  shipmentId: string;
  status: string;
  location?: string;
  notes?: string;
  timestamp: string;
  createdAt: string;
}

interface MockDb {
  users: MockUser[];
  requests: MockRequest[];
  quotes: MockQuote[];
  shipments: MockShipment[];
  tracking: MockTracking[];
}

const iso = (offsetMs: number) => new Date(Date.now() + offsetMs).toISOString();
const days = (count: number) => count * DAY_MS;

function makeId(): string {
  const cryptoApi = globalThis.crypto as Crypto | undefined;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID();
  }
  return `id-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
}

function createSeedDb(): MockDb {
  const userIds = {
    admin: makeId(),
    alex: makeId(),
    sam: makeId(),
    jordan: makeId(),
    riley: makeId(),
    morgan: makeId(),
  };

  const users: MockUser[] = [
    {
      id: userIds.admin,
      email: 'admin@example.com',
      password: DEMO_PASSWORD,
      role: 'ADMIN',
      name: 'Casey Rivera',
      companyName: 'Freight Quote Platform',
      status: 'ACTIVE',
      createdAt: iso(-days(30)),
    },
    {
      id: userIds.alex,
      email: 'alex@example.com',
      password: DEMO_PASSWORD,
      role: 'SHIPPER',
      name: 'Alex Morgan',
      companyName: 'Blue Harbor Imports',
      status: 'ACTIVE',
      createdAt: iso(-days(21)),
    },
    {
      id: userIds.sam,
      email: 'sam@example.com',
      password: DEMO_PASSWORD,
      role: 'SHIPPER',
      name: 'Sam Taylor',
      companyName: 'Cedar Point Traders',
      status: 'ACTIVE',
      createdAt: iso(-days(18)),
    },
    {
      id: userIds.jordan,
      email: 'jordan@example.com',
      password: DEMO_PASSWORD,
      role: 'FORWARDER',
      name: 'Jordan Lee',
      companyName: 'Summit Freight Lines',
      status: 'ACTIVE',
      createdAt: iso(-days(16)),
    },
    {
      id: userIds.riley,
      email: 'riley@example.com',
      password: DEMO_PASSWORD,
      role: 'FORWARDER',
      name: 'Riley Chen',
      companyName: 'Atlas Ocean Forwarding',
      status: 'ACTIVE',
      createdAt: iso(-days(12)),
    },
    {
      id: userIds.morgan,
      email: 'morgan@example.com',
      password: DEMO_PASSWORD,
      role: 'FORWARDER',
      name: 'Morgan Patel',
      companyName: 'Harbor Bridge Logistics',
      status: 'PENDING',
      createdAt: iso(-days(1)),
    },
  ];

  const openRequestId = makeId();
  const quotedRequestId = makeId();
  const tokyoRequestId = makeId();
  const bookedRequestId = makeId();

  const requests: MockRequest[] = [
    {
      id: openRequestId,
      shipperId: userIds.alex,
      origin: 'Singapore',
      destination: 'Rotterdam',
      cargoDetails: { type: 'Electronics', weight: 5000, volume: 20 },
      preferredDate: iso(days(14)),
      status: 'OPEN',
      createdAt: iso(-days(3)),
    },
    {
      id: quotedRequestId,
      shipperId: userIds.sam,
      origin: 'Busan',
      destination: 'Los Angeles',
      cargoDetails: { type: 'Furniture', weight: 8200, volume: 42 },
      preferredDate: iso(days(21)),
      status: 'QUOTED',
      createdAt: iso(-days(2)),
    },
    {
      id: tokyoRequestId,
      shipperId: userIds.alex,
      origin: 'Tokyo',
      destination: 'Seattle',
      cargoDetails: { type: 'Industrial Machinery', weight: 3000, volume: 12 },
      preferredDate: iso(days(18)),
      status: 'QUOTED',
      createdAt: iso(-days(1)),
    },
    {
      id: bookedRequestId,
      shipperId: userIds.alex,
      origin: 'Hamburg',
      destination: 'New York',
      cargoDetails: { type: 'Auto Parts', weight: 12000, volume: 55 },
      preferredDate: iso(days(10)),
      status: 'BOOKED',
      createdAt: iso(-days(8)),
    },
  ];

  const acceptedQuoteId = makeId();
  const shipmentId = makeId();

  const quotes: MockQuote[] = [
    {
      id: makeId(),
      requestId: quotedRequestId,
      forwarderId: userIds.jordan,
      price: 4200,
      currency: 'USD',
      transitTime: '18 days',
      validUntil: iso(days(7)),
      status: 'OPEN',
      createdAt: iso(-days(2) + 3600_000),
    },
    {
      id: makeId(),
      requestId: quotedRequestId,
      forwarderId: userIds.riley,
      price: 3900,
      currency: 'USD',
      transitTime: '22 days',
      validUntil: iso(days(5)),
      status: 'OPEN',
      createdAt: iso(-days(2) + 7200_000),
    },
    {
      id: makeId(),
      requestId: tokyoRequestId,
      forwarderId: userIds.jordan,
      price: 2850,
      currency: 'USD',
      transitTime: '12 days',
      validUntil: iso(days(7)),
      status: 'OPEN',
      createdAt: iso(-days(1) + 3600_000),
    },
    {
      id: makeId(),
      requestId: tokyoRequestId,
      forwarderId: userIds.riley,
      price: 2600,
      currency: 'USD',
      transitTime: '15 days',
      validUntil: iso(days(7)),
      status: 'OPEN',
      createdAt: iso(-days(1) + 7200_000),
    },
    {
      id: acceptedQuoteId,
      requestId: bookedRequestId,
      forwarderId: userIds.jordan,
      price: 6100,
      currency: 'USD',
      transitTime: '16 days',
      validUntil: iso(days(10)),
      status: 'ACCEPTED',
      createdAt: iso(-days(8) + 5400_000),
    },
    {
      id: makeId(),
      requestId: bookedRequestId,
      forwarderId: userIds.riley,
      price: 6500,
      currency: 'USD',
      transitTime: '14 days',
      validUntil: iso(days(10)),
      status: 'DECLINED',
      createdAt: iso(-days(8) + 7200_000),
    },
  ];

  const shipments: MockShipment[] = [
    {
      id: shipmentId,
      requestId: bookedRequestId,
      quoteId: acceptedQuoteId,
      shipperId: userIds.alex,
      forwarderId: userIds.jordan,
      currentStatus: 'In Transit',
      createdAt: iso(-days(7)),
    },
  ];

  const tracking: MockTracking[] = [
    {
      id: makeId(),
      shipmentId,
      status: 'Shipment Received',
      location: 'Hamburg, Germany',
      notes: 'Cargo received at origin warehouse.',
      timestamp: iso(-days(6)),
      createdAt: iso(-days(6)),
    },
    {
      id: makeId(),
      shipmentId,
      status: 'Departed Origin Port',
      location: 'Hamburg, Germany',
      notes: 'Container loaded on vessel.',
      timestamp: iso(-days(5)),
      createdAt: iso(-days(5)),
    },
    {
      id: makeId(),
      shipmentId,
      status: 'In Transit',
      location: 'North Atlantic',
      notes: 'Vessel en route to New York.',
      timestamp: iso(-days(2)),
      createdAt: iso(-days(2)),
    },
  ];

  return { users, requests, quotes, shipments, tracking };
}

let memoryFallback: MockDb | null = null;

function loadDb(): MockDb {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MockDb>;
      if (
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.requests) &&
        Array.isArray(parsed.quotes) &&
        Array.isArray(parsed.shipments) &&
        Array.isArray(parsed.tracking)
      ) {
        return parsed as MockDb;
      }
    }
  } catch {
    memoryFallback = memoryFallback ?? createSeedDb();
    return memoryFallback;
  }

  const seeded = createSeedDb();
  persistDb(seeded);
  return seeded;
}

function persistDb(db: MockDb) {
  memoryFallback = db;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Storage may be unavailable (private mode); the in-memory copy keeps the demo working.
  }
}

export function resetDemoData() {
  memoryFallback = null;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors and fall back to a fresh in-memory seed.
  }
}

function publicUser(user: MockUser): AuthUser {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    companyName: user.companyName ?? null,
    status: user.status,
  };
}

function adminUser(user: MockUser): AdminUser {
  return {
    ...publicUser(user),
    status: user.status,
    createdAt: user.createdAt,
  };
}

function userSummary(user: MockUser | undefined): UserSummary | undefined {
  if (!user) return undefined;
  return {
    id: user.id,
    name: user.name,
    companyName: user.companyName ?? null,
  };
}

function success<T>(config: Parameters<AxiosAdapter>[0], data: T, status = 200): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: status === 201 ? 'Created' : 'OK',
    headers: {},
    config,
  };
}

function failure(config: Parameters<AxiosAdapter>[0], status: number, message: string): never {
  const response: AxiosResponse = {
    data: { statusCode: status, message },
    status,
    statusText: 'Error',
    headers: {},
    config,
  };
  throw new AxiosError(message, status === 401 ? 'ERR_UNAUTHORIZED' : 'ERR_BAD_REQUEST', config, undefined, response);
}

function parseBody<T>(data: unknown): T {
  if (typeof data === 'string' && data.length > 0) {
    return JSON.parse(data) as T;
  }
  return (data ?? {}) as T;
}

export function createMockAdapter(): AxiosAdapter {
  return async (config) => {
    const method = (config.method ?? 'get').toLowerCase();
    const url = (config.url ?? '/').split('?')[0].replace(/\/+$/, '') || '/';
    const db = loadDb();

    let body: Record<string, unknown> = {};
    if (method !== 'get' && method !== 'delete') {
      try {
        body = parseBody<Record<string, unknown>>(config.data);
      } catch {
        failure(config, 400, 'Invalid JSON body');
      }
    }

    const params = (config.params ?? {}) as Record<string, string | undefined>;

    const getHeader = (name: string): string | undefined => {
      if (typeof config.headers.get === 'function') {
        const value = config.headers.get(name);
        return typeof value === 'string' ? value : undefined;
      }
      const headers = config.headers as unknown as Record<string, unknown>;
      const value = headers[name];
      return typeof value === 'string' ? value : undefined;
    };

    const currentUser = (): MockUser => {
      const header = getHeader('Authorization');
      const token = header?.replace(/^Bearer\s+/i, '') ?? '';
      const userId = token.startsWith(TOKEN_PREFIX) ? token.slice(TOKEN_PREFIX.length) : '';
      const user = db.users.find((candidate) => candidate.id === userId);
      if (!user) {
        failure(config, 401, 'Unauthorized');
      }
      if (user.status === 'SUSPENDED') {
        failure(config, 401, 'This account has been suspended.');
      }
      return user;
    };

    const respond = <T>(data: T, status = 200) => {
      if (method !== 'get') {
        persistDb(db);
      }
      return success(config, data, status);
    };

    const findRequest = (id: string): MockRequest => {
      const request = db.requests.find((candidate) => candidate.id === id);
      if (!request) {
        failure(config, 404, 'Shipment request not found');
      }
      return request;
    };

    const summarizeRequest = (request: MockRequest): ShipmentRequestSummary => ({
      ...request,
      shipper: userSummary(db.users.find((user) => user.id === request.shipperId)),
      _count: { quotes: db.quotes.filter((quote) => quote.requestId === request.id).length },
    });

    const detailRequest = (request: MockRequest, includeAllQuotes: boolean, viewerId?: string): ShipmentRequestDetails => {
      const quotes = db.quotes
        .filter((quote) => quote.requestId === request.id)
        .filter((quote) => includeAllQuotes || quote.forwarderId === viewerId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((quote) => ({
          ...quote,
          forwarder: userSummary(db.users.find((user) => user.id === quote.forwarderId)),
        }));
      const shipment = db.shipments.find((candidate) => candidate.requestId === request.id);
      return {
        ...request,
        shipper: userSummary(db.users.find((user) => user.id === request.shipperId)),
        quotes,
        shipment: shipment
          ? {
              ...shipment,
              forwarder: userSummary(db.users.find((user) => user.id === shipment.forwarderId)),
            }
          : null,
      };
    };

    const authMatch = /^\/auth\/(register|login)$/.exec(url);
    if (authMatch && method === 'post') {
      const email = String(body.email ?? '').trim().toLowerCase();
      const password = String(body.password ?? '');

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        failure(config, 400, 'email must be a valid email address');
      }

      if (authMatch[1] === 'register') {
        const role = body.role;
        const name = String(body.name ?? '').trim();
        if (password.length < 8) {
          failure(config, 400, 'password must be between 8 and 72 characters');
        }
        if (role !== 'SHIPPER' && role !== 'FORWARDER') {
          failure(config, 400, 'role must be either SHIPPER or FORWARDER');
        }
        if (name.length === 0) {
          failure(config, 400, 'name should not be empty');
        }
        if (db.users.some((user) => user.email === email)) {
          failure(config, 409, 'User with this email already exists');
        }
        const user: MockUser = {
          id: makeId(),
          email,
          password,
          role,
          name,
          companyName: body.companyName ? String(body.companyName).trim() : undefined,
          status: 'ACTIVE',
          createdAt: new Date().toISOString(),
        };
        db.users.push(user);
        return respond({ message: 'User registered successfully', userId: user.id }, 201);
      }

      const user = db.users.find((candidate) => candidate.email === email);
      if (!user || user.password !== password) {
        failure(config, 401, 'Invalid email or password');
      }
      if (user.status === 'SUSPENDED') {
        failure(config, 401, 'This account has been suspended. Contact an administrator.');
      }
      const payload: LoginResponse = {
        accessToken: `${TOKEN_PREFIX}${user.id}`,
        user: publicUser(user),
      };
      return respond(payload, 201);
    }

    if (url === '/users/me') {
      const user = currentUser();
      if (method === 'get') {
        return respond(publicUser(user));
      }
      if (method === 'patch') {
        if (body.name !== undefined) {
          const name = String(body.name).trim();
          if (name.length < 2) {
            failure(config, 400, 'name must be at least 2 characters long');
          }
          user.name = name;
        }
        if (body.companyName !== undefined) {
          user.companyName = String(body.companyName).trim();
        }
        return respond(publicUser(user));
      }
    }

    if (url === '/users/admin' && method === 'get') {
      const user = currentUser();
      if (user.role !== 'ADMIN') {
        failure(config, 403, 'Admin access required');
      }
      const role = params.role;
      const status = params.status;
      return respond(
        db.users
          .filter((candidate) => !role || candidate.role === role)
          .filter((candidate) => !status || candidate.status === status)
          .slice()
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map(adminUser),
      );
    }

    const adminStatusMatch = /^\/users\/admin\/([^/]+)\/status$/.exec(url);
    if (adminStatusMatch && method === 'patch') {
      const admin = currentUser();
      if (admin.role !== 'ADMIN') {
        failure(config, 403, 'Admin access required');
      }
      const target = db.users.find((candidate) => candidate.id === adminStatusMatch[1]);
      if (!target) {
        failure(config, 404, 'User not found');
      }
      const status = body.status;
      if (status !== 'PENDING' && status !== 'ACTIVE' && status !== 'SUSPENDED') {
        failure(config, 400, 'status must be one of: PENDING, ACTIVE, SUSPENDED');
      }
      if (target.id === admin.id && status !== 'ACTIVE') {
        failure(config, 400, 'You cannot deactivate your own account');
      }
      target.status = status;
      return respond(adminUser(target));
    }

    if (url === '/shipments/requests') {
      const user = currentUser();
      if (method === 'get') {
        const visible = db.requests
          .filter((request) => {
            if (user.role === 'SHIPPER') return request.shipperId === user.id;
            if (user.role === 'FORWARDER') return request.status === 'OPEN' || request.status === 'QUOTED';
            return true;
          })
          .slice()
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        return respond(visible.map(summarizeRequest));
      }
      if (method === 'post') {
        if (user.role !== 'SHIPPER') {
          failure(config, 403, 'Only shippers can create shipment requests');
        }
        const origin = String(body.origin ?? '').trim();
        const destination = String(body.destination ?? '').trim();
        const preferredDate = String(body.preferredDate ?? '');
        const cargoDetails = body.cargoDetails as CargoDetails | undefined;
        if (!origin || !destination) {
          failure(config, 400, 'origin and destination are required');
        }
        if (!preferredDate || Number.isNaN(new Date(preferredDate).getTime())) {
          failure(config, 400, 'preferredDate must be a valid ISO date string');
        }
        if (!cargoDetails || typeof cargoDetails !== 'object') {
          failure(config, 400, 'cargoDetails must be an object');
        }
        const request: MockRequest = {
          id: makeId(),
          shipperId: user.id,
          origin,
          destination,
          cargoDetails,
          preferredDate: new Date(preferredDate).toISOString(),
          status: 'OPEN',
          createdAt: new Date().toISOString(),
        };
        db.requests.push(request);
        return respond(request, 201);
      }
    }

    const cancelMatch = /^\/shipments\/requests\/([^/]+)\/cancel$/.exec(url);
    if (cancelMatch && method === 'patch') {
      const user = currentUser();
      if (user.role !== 'SHIPPER') {
        failure(config, 403, 'Only shippers can cancel shipment requests');
      }
      const request = findRequest(cancelMatch[1]);
      if (request.shipperId !== user.id) {
        failure(config, 403, 'You can only cancel your own requests');
      }
      if (request.status !== 'OPEN' && request.status !== 'QUOTED') {
        failure(config, 400, 'Only open or quoted requests can be cancelled');
      }
      request.status = 'CANCELLED';
      db.quotes
        .filter((quote) => quote.requestId === request.id && quote.status === 'OPEN')
        .forEach((quote) => {
          quote.status = 'DECLINED';
        });
      return respond(request);
    }

    const requestDetailMatch = /^\/shipments\/requests\/([^/]+)$/.exec(url);
    if (requestDetailMatch && method === 'get') {
      const user = currentUser();
      const request = findRequest(requestDetailMatch[1]);
      const isOwner = request.shipperId === user.id;
      const hasQuoted = db.quotes.some((quote) => quote.requestId === request.id && quote.forwarderId === user.id);
      const isQuotableForwarder =
        user.role === 'FORWARDER' && (request.status === 'OPEN' || request.status === 'QUOTED');
      if (user.role !== 'ADMIN' && !isOwner && !hasQuoted && !isQuotableForwarder) {
        failure(config, 403, 'You do not have access to this request');
      }
      const includeAllQuotes = user.role === 'ADMIN' || (user.role === 'SHIPPER' && isOwner);
      return respond(detailRequest(request, includeAllQuotes, user.id));
    }

    if (url === '/quotes' && method === 'post') {
      const user = currentUser();
      if (user.role !== 'FORWARDER') {
        failure(config, 403, 'Only forwarders can submit quotes');
      }
      const payload = body as unknown as CreateQuotePayload & { requestId?: string };
      const request = findRequest(String(payload.requestId ?? ''));
      if (request.status !== 'OPEN' && request.status !== 'QUOTED') {
        failure(config, 400, 'This request is no longer accepting quotes');
      }
      const price = Number(payload.price);
      if (!Number.isFinite(price) || price <= 0) {
        failure(config, 400, 'price must be a positive number');
      }
      const validUntil = new Date(String(payload.validUntil ?? ''));
      if (Number.isNaN(validUntil.getTime())) {
        failure(config, 400, 'validUntil must be a valid ISO date string');
      }
      if (validUntil.getTime() <= Date.now()) {
        failure(config, 400, 'validUntil must be a future date');
      }
      if (
        db.quotes.some(
          (quote) => quote.requestId === request.id && quote.forwarderId === user.id && quote.status === 'OPEN',
        )
      ) {
        failure(config, 400, 'You already have an open quote for this request');
      }
      const currency = String(payload.currency ?? 'USD').toUpperCase();
      if (!['USD', 'EUR', 'GBP'].includes(currency)) {
        failure(config, 400, 'currency must be one of: USD, EUR, GBP');
      }
      const quote: MockQuote = {
        id: makeId(),
        requestId: request.id,
        forwarderId: user.id,
        price: Math.round(price * 100) / 100,
        currency,
        transitTime: payload.transitTime ? String(payload.transitTime) : undefined,
        validUntil: validUntil.toISOString(),
        status: 'OPEN',
        createdAt: new Date().toISOString(),
      };
      db.quotes.push(quote);
      if (request.status === 'OPEN') {
        request.status = 'QUOTED';
      }
      return respond(
        {
          ...quote,
          forwarder: userSummary(user),
        },
        201,
      );
    }

    const quotesByRequestMatch = /^\/quotes\/request\/([^/]+)$/.exec(url);
    if (quotesByRequestMatch && method === 'get') {
      const user = currentUser();
      const request = findRequest(quotesByRequestMatch[1]);
      if (user.role === 'SHIPPER' && request.shipperId !== user.id) {
        failure(config, 403, 'You do not have access to these quotes');
      }
      const quotes = db.quotes
        .filter((quote) => quote.requestId === request.id)
        .filter((quote) => user.role !== 'FORWARDER' || quote.forwarderId === user.id)
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((quote) => ({
          ...quote,
          forwarder: userSummary(db.users.find((candidate) => candidate.id === quote.forwarderId)),
        }));
      return respond(quotes);
    }

    const quoteStatusMatch = /^\/quotes\/([^/]+)\/status$/.exec(url);
    if (quoteStatusMatch && method === 'patch') {
      const user = currentUser();
      if (user.role !== 'SHIPPER') {
        failure(config, 403, 'Only shippers can accept or decline quotes');
      }
      const quote = db.quotes.find((candidate) => candidate.id === quoteStatusMatch[1]);
      if (!quote) {
        failure(config, 404, 'Quote not found');
      }
      const request = findRequest(quote.requestId);
      if (request.shipperId !== user.id) {
        failure(config, 403, 'Only the shipper who owns the request can respond to this quote');
      }
      const status = body.status;
      if (status !== 'ACCEPTED' && status !== 'DECLINED') {
        failure(config, 400, 'status must be either ACCEPTED or DECLINED');
      }
      if (quote.status !== 'OPEN') {
        failure(config, 400, `This quote has already been ${quote.status.toLowerCase()}`);
      }
      if (new Date(quote.validUntil).getTime() <= Date.now()) {
        quote.status = 'EXPIRED';
        persistDb(db);
        failure(config, 400, 'This quote has expired');
      }
      if (status === 'DECLINED') {
        quote.status = 'DECLINED';
        return respond({ ...quote, forwarder: userSummary(db.users.find((candidate) => candidate.id === quote.forwarderId)) });
      }
      if (request.status !== 'OPEN' && request.status !== 'QUOTED') {
        failure(config, 400, 'This request is no longer open for quote acceptance');
      }
      quote.status = 'ACCEPTED';
      request.status = 'BOOKED';
      db.quotes
        .filter((candidate) => candidate.requestId === request.id && candidate.id !== quote.id && candidate.status === 'OPEN')
        .forEach((candidate) => {
          candidate.status = 'DECLINED';
        });
      const shipment: MockShipment = {
        id: makeId(),
        requestId: request.id,
        quoteId: quote.id,
        shipperId: request.shipperId,
        forwarderId: quote.forwarderId,
        currentStatus: 'BOOKED',
        createdAt: new Date().toISOString(),
      };
      db.shipments.push(shipment);
      return respond({
        ...quote,
        shipmentId: shipment.id,
        forwarder: userSummary(db.users.find((candidate) => candidate.id === quote.forwarderId)),
      });
    }

    const trackingMatch = /^\/shipments\/([^/]+)\/tracking$/.exec(url);
    if (trackingMatch) {
      const user = currentUser();
      const shipment = db.shipments.find((candidate) => candidate.id === trackingMatch[1]);
      if (!shipment) {
        failure(config, 404, 'Shipment not found');
      }
      if (method === 'get') {
        if (user.role !== 'ADMIN' && shipment.shipperId !== user.id && shipment.forwarderId !== user.id) {
          failure(config, 403, 'You do not have access to this shipment tracking history');
        }
        return respond(
          db.tracking
            .filter((update) => update.shipmentId === shipment.id)
            .slice()
            .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
        );
      }
      if (method === 'post') {
        if (user.role !== 'ADMIN' && shipment.forwarderId !== user.id) {
          failure(config, 403, 'Only the assigned forwarder or an admin can add tracking updates');
        }
        const payload = body as unknown as CreateTrackingPayload;
        const status = String(payload.status ?? '').trim();
        if (!status) {
          failure(config, 400, 'status should not be empty');
        }
        const now = new Date().toISOString();
        const update: MockTracking = {
          id: makeId(),
          shipmentId: shipment.id,
          status,
          location: payload.location ? String(payload.location) : undefined,
          notes: payload.notes ? String(payload.notes) : undefined,
          timestamp: now,
          createdAt: now,
        };
        db.tracking.push(update);
        shipment.currentStatus = status;
        return respond(update, 201);
      }
    }

    return failure(config, 404, `Cannot ${method.toUpperCase()} ${url}`);
  };
}
