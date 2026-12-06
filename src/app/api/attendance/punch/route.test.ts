// Polyfill MUST be before any Next.js imports
if (typeof global.Request === 'undefined') {
  global.Request = class Request {
    constructor(input, init = {}) {
      this._url = typeof input === 'string' ? input : input.url;
      this._method = init.method || 'GET';
      this._headers = new Headers(init.headers);
      this._body = init.body;
      this._bodyUsed = false;
    }
    get url() { return this._url; }
    get method() { return this._method; }
    get headers() { return this._headers; }
    get body() { return this._body; }
    get bodyUsed() { return this._bodyUsed; }
    async json() { return JSON.parse(this._body || '{}'); }
    async text() { return this._body || ''; }
    clone() { return new Request(this._url, { method: this._method, headers: this._headers, body: this._body }); }
  };
}

if (typeof global.Response === 'undefined') {
  global.Response = class Response {
    constructor(body, init = {}) {
      this._body = body;
      this._status = init.status || 200;
      this._statusText = init.statusText || 'OK';
      this._headers = new Headers(init.headers);
      this._ok = this._status >= 200 && this._status < 300;
    }
    get body() { return this._body; }
    get status() { return this._status; }
    get statusText() { return this._statusText; }
    get headers() { return this._headers; }
    get ok() { return this._ok; }
    async json() { return JSON.parse(this._body || '{}'); }
    async text() { return this._body || ''; }
    static json(data, init = {}) {
      return new Response(JSON.stringify(data), { ...init, headers: { 'Content-Type': 'application/json', ...init.headers } });
    }
  };
}

if (typeof global.Headers === 'undefined') {
  global.Headers = class Headers {
    constructor(init = {}) {
      this._headers = new Map();
      if (init instanceof Headers) {
        init.forEach((v, k) => this._headers.set(k.toLowerCase(), v));
      } else if (Array.isArray(init)) {
        init.forEach(([k, v]) => this._headers.set(k.toLowerCase(), v));
      } else {
        Object.entries(init).forEach(([k, v]) => this._headers.set(k.toLowerCase(), v));
      }
    }
    get(key) { return this._headers.get(key.toLowerCase()) || null; }
    set(key, value) { this._headers.set(key.toLowerCase(), value); }
    has(key) { return this._headers.has(key.toLowerCase()); }
    delete(key) { this._headers.delete(key.toLowerCase()); }
    append(key, value) {
      const existing = this.get(key);
      this.set(key, existing ? `${existing}, ${value}` : value);
    }
    forEach(callback) { this._headers.forEach(callback); }
    entries() { return this._headers.entries(); }
    keys() { return this._headers.keys(); }
    values() { return this._headers.values(); }
    *[Symbol.iterator]() { yield* this._headers.entries(); }
  };
}

// Create a mock supabase client that we can share
let mockSupabaseInstance = null;

function createMockSupabase() {
  const mock = {
    auth: {
      getUser: jest.fn(),
    },
    from: jest.fn(),
    select: jest.fn(),
    eq: jest.fn(),
    gte: jest.fn(),
    order: jest.fn(),
    limit: jest.fn(),
    single: jest.fn(),
    insert: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    // Helper to mock the chain ending without .single()
    then: undefined,
  };
  
  // Chain methods return the mock itself
  mock.from.mockReturnValue(mock);
  mock.select.mockReturnValue(mock);
  mock.eq.mockReturnValue(mock);
  mock.gte.mockReturnValue(mock);
  mock.order.mockReturnValue(mock);
  mock.limit.mockReturnValue(mock);
  mock.insert.mockReturnValue(mock);
  mock.update.mockReturnValue(mock);
  mock.delete.mockReturnValue(mock);
  
  // Handle the case where the chain doesn't end with .single() (like todayLogs query)
  // We use a custom then() to intercept Promise resolution
  const chainWithoutSingle = {
    then: function(resolve) {
      // This will be called when the chain is awaited without .single()
      // Return the mock data for todayLogs
      return Promise.resolve({ data: [], error: null }).then(resolve);
    }
  };
  
  // The chain from .order() without .single() should return the data directly
  mock.order.mockImplementation(function() {
    // Return an object that can be awaited directly
    return {
      then: (resolve) => Promise.resolve({ data: [], error: null }).then(resolve),
      // Also support .catch for error handling
      catch: (reject) => Promise.resolve({ data: [], error: null }).catch(reject),
    };
  });
  
  return mock;
}

// Mock the supabase server module
jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(() => {
    if (!mockSupabaseInstance) {
      mockSupabaseInstance = createMockSupabase();
    }
    return mockSupabaseInstance;
  }),
}));

// Mock notifications
jest.mock('@/lib/notifications', () => ({
  sendOutsidePunchAlert: jest.fn().mockResolvedValue({ success: true }),
  getAdminEmailsForCompany: jest.fn().mockResolvedValue(['admin@empresa.com']),
}));

import { NextRequest } from 'next/server';
import { POST } from './route';
import { createClient } from '@/lib/supabase/server';

describe('/api/attendance/punch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSupabaseInstance = createMockSupabase();
    
    // Default: authenticated user
    mockSupabaseInstance.auth.getUser.mockResolvedValue({
      data: { user: { id: 'worker-123' } },
      error: null,
    });
  });

  const createRequest = (body: { type: string; lat: number; lng: number }) => {
    return new NextRequest('http://localhost:3000/api/attendance/punch', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    });
  };

  const setupProfileMock = (profile) => {
    mockSupabaseInstance.single.mockResolvedValueOnce({
      data: profile,
      error: null,
    });
  };

  const setupBranchMock = (branch) => {
    mockSupabaseInstance.single.mockResolvedValueOnce({
      data: branch,
      error: null,
    });
  };

  const setupTodayLogsMock = (logs) => {
    // The todayLogs query doesn't use .single(), it just ends at .order()
    // We need to mock the .order() to return a thenable that resolves to the data
    mockSupabaseInstance.order.mockImplementationOnce(() => ({
      then: (resolve) => Promise.resolve({ data: logs, error: null }).then(resolve),
      catch: (reject) => Promise.resolve({ data: logs, error: null }).catch(reject),
    }));
  };

  const setupInsertMock = (log) => {
    mockSupabaseInstance.single.mockResolvedValueOnce({
      data: log,
      error: null,
    });
  };

  const setupFullFlow = (profile, branch, todayLogs = [], insertLog = { id: 'log-123', type: 'entry', timestamp: new Date().toISOString(), is_outside: false }) => {
    setupProfileMock(profile);
    setupBranchMock(branch);
    setupTodayLogsMock(todayLogs);
    setupInsertMock(insertLog);
  };

  describe('Validación básica', () => {
    it('debe rechazar peticiones sin autenticación', async () => {
      mockSupabaseInstance.auth.getUser.mockResolvedValueOnce({
        data: { user: null },
        error: null,
      });

      const req = createRequest({ type: 'entry', lat: -12.0464, lng: -77.0428 });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('No autenticado');
    });

    it('debe rechazar body inválido', async () => {
      const req = createRequest({ type: 'invalid', lat: -12.0464, lng: -77.0428 });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Datos inválidos');
    });

    it('debe rechazar latitud fuera de rango', async () => {
      const req = createRequest({ type: 'entry', lat: 100, lng: -77.0428 });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Datos inválidos');
    });
  });

  describe('Perfil de usuario', () => {
    it('debe rechazar si el perfil no existe', async () => {
      setupProfileMock(null);

      const req = createRequest({ type: 'entry', lat: -12.0464, lng: -77.0428 });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Perfil no encontrado');
    });

    it('debe rechazar si el usuario no es worker', async () => {
      setupProfileMock({ id: 'user-1', role: 'admin', status: 'active', branch_id: 'branch-1', company_id: 'comp-1' });

      const req = createRequest({ type: 'entry', lat: -12.0464, lng: -77.0428 });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(403);
      expect(data.error).toBe('Solo trabajadores pueden marcar asistencia');
    });

    it('debe rechazar si el usuario está inactivo', async () => {
      setupProfileMock({ id: 'user-1', role: 'worker', status: 'inactive', branch_id: 'branch-1', company_id: 'comp-1' });

      const req = createRequest({ type: 'entry', lat: -12.0464, lng: -77.0428 });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(403);
      expect(data.error).toBe('Usuario inactivo');
    });

    it('debe rechazar si no tiene sede asignada', async () => {
      setupProfileMock({ id: 'user-1', role: 'worker', status: 'active', branch_id: null, company_id: 'comp-1' });

      const req = createRequest({ type: 'entry', lat: -12.0464, lng: -77.0428 });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('No tienes sede asignada');
    });
  });

  describe('Validación de sede', () => {
    const validProfile = { 
      id: 'worker-123', 
      role: 'worker', 
      status: 'active', 
      branch_id: 'branch-1', 
      company_id: 'comp-1',
      full_name: 'Juan Pérez',
      dni: '12345678',
    };

    it('debe rechazar si la sede no existe', async () => {
      setupProfileMock(validProfile);
      setupBranchMock(null);

      const req = createRequest({ type: 'entry', lat: -12.0464, lng: -77.0428 });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Sede no encontrada o inactiva');
    });

    it('debe rechazar si la sede está inactiva', async () => {
      setupProfileMock(validProfile);
      setupBranchMock({ 
        id: 'branch-1', 
        name: 'Sede Principal', 
        lat: -12.0464, 
        lng: -77.0428, 
        radius_meters: 100,
        is_active: false,
      });

      const req = createRequest({ type: 'entry', lat: -12.0464, lng: -77.0428 });
      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Sede no encontrada o inactiva');
    });
  });

  describe('Geofencing y marcación', () => {
    const validProfile = { 
      id: 'worker-123', 
      role: 'worker', 
      status: 'active', 
      branch_id: 'branch-1', 
      company_id: 'comp-1',
      full_name: 'Juan Pérez',
      dni: '12345678',
    };
    const validBranch = { 
      id: 'branch-1', 
      name: 'Sede Principal', 
      lat: -12.0464, 
      lng: -77.0428, 
      radius_meters: 100,
      is_active: true,
    };

    it('debe permitir marcación dentro del radio', async () => {
      setupFullFlow(validProfile, validBranch, [], { id: 'log-123', type: 'entry', timestamp: new Date().toISOString(), is_outside: false });

      // Coordenadas a ~50m de la sede
      const req = createRequest({ 
        type: 'entry', 
        lat: -12.0460, 
        lng: -77.0428 
      });

      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.isOutside).toBe(false);
      expect(data.distance).toBeLessThan(100);
    });

    it('debe detectar marcación fuera del radio', async () => {
      setupFullFlow(validProfile, validBranch, [], { id: 'log-123', type: 'entry', timestamp: new Date().toISOString(), is_outside: true });

      // Coordenadas a ~300m de la sede
      const req = createRequest({ 
        type: 'entry', 
        lat: -12.0430, 
        lng: -77.0428 
      });

      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.isOutside).toBe(true);
      expect(data.distance).toBeGreaterThan(100);
    });

    it('debe guardar is_outside=true en el log cuando está fuera', async () => {
      setupFullFlow(validProfile, validBranch, [], { id: 'log-123', type: 'entry', timestamp: new Date().toISOString(), is_outside: true });

      const req = createRequest({ 
        type: 'entry', 
        lat: -12.0430, 
        lng: -77.0428 
      });

      await POST(req);

      // Verificar que insert se llamó con is_outside: true
      expect(mockSupabaseInstance.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          is_outside: true,
        })
      );
    });
  });

  describe('Notificación email (Fase 2)', () => {
    const validProfile = { 
      id: 'worker-123', 
      role: 'worker', 
      status: 'active', 
      branch_id: 'branch-1', 
      company_id: 'comp-1',
      full_name: 'Juan Pérez',
      dni: '12345678',
    };
    const validBranch = { 
      id: 'branch-1', 
      name: 'Sede Principal', 
      lat: -12.0464, 
      lng: -77.0428, 
      radius_meters: 100,
      is_active: true,
    };

    beforeEach(() => {
      // Reset notification mocks
      const { getAdminEmailsForCompany, sendOutsidePunchAlert } = require('@/lib/notifications');
      getAdminEmailsForCompany.mockResolvedValue(['admin1@empresa.com', 'admin2@empresa.com']);
      sendOutsidePunchAlert.mockResolvedValue({ success: true });
    });

    it('debe llamar a getAdminEmailsForCompany cuando isOutside es true', async () => {
      setupFullFlow(validProfile, validBranch, [], { id: 'log-123', type: 'entry', timestamp: new Date().toISOString(), is_outside: true });

      const req = createRequest({ 
        type: 'entry', 
        lat: -12.0430, 
        lng: -77.0428 
      });

      await POST(req);

      const { getAdminEmailsForCompany } = require('@/lib/notifications');
      expect(getAdminEmailsForCompany).toHaveBeenCalledWith(mockSupabaseInstance, 'comp-1');
    });

    it('debe llamar a sendOutsidePunchAlert con datos correctos cuando isOutside es true', async () => {
      setupFullFlow(validProfile, validBranch, [], { id: 'log-123', type: 'entry', timestamp: new Date().toISOString(), is_outside: true });

      const req = createRequest({ 
        type: 'entry', 
        lat: -12.0430, 
        lng: -77.0428 
      });

      await POST(req);

      const { sendOutsidePunchAlert } = require('@/lib/notifications');
      expect(sendOutsidePunchAlert).toHaveBeenCalledWith(
        expect.objectContaining({
          workerName: 'Juan Pérez',
          workerDni: '12345678',
          punchType: 'entry',
          branchName: 'Sede Principal',
          branchRadiusMeters: 100,
        }),
        ['admin1@empresa.com', 'admin2@empresa.com']
      );
    });

    it('NO debe llamar a notificaciones cuando isOutside es false', async () => {
      setupFullFlow(validProfile, validBranch, [], { id: 'log-123', type: 'entry', timestamp: new Date().toISOString(), is_outside: false });

      const req = createRequest({ 
        type: 'entry', 
        lat: -12.0460, 
        lng: -77.0428 
      });

      await POST(req);

      const { getAdminEmailsForCompany, sendOutsidePunchAlert } = require('@/lib/notifications');
      expect(getAdminEmailsForCompany).not.toHaveBeenCalled();
      expect(sendOutsidePunchAlert).not.toHaveBeenCalled();
    });

    it('debe manejar error en getAdminEmailsForCompany sin fallar la marcación', async () => {
      const { getAdminEmailsForCompany } = require('@/lib/notifications');
      getAdminEmailsForCompany.mockRejectedValueOnce(new Error('DB error'));
      
      setupFullFlow(validProfile, validBranch, [], { id: 'log-123', type: 'entry', timestamp: new Date().toISOString(), is_outside: true });

      const req = createRequest({ 
        type: 'entry', 
        lat: -12.0430, 
        lng: -77.0428 
      });

      const response = await POST(req);
      const data = await response.json();

      // La marcación debe seguir funcionando
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });

    it('debe manejar error en sendOutsidePunchAlert sin fallar la marcación', async () => {
      const { sendOutsidePunchAlert } = require('@/lib/notifications');
      sendOutsidePunchAlert.mockRejectedValueOnce(new Error('Email error'));
      
      setupFullFlow(validProfile, validBranch, [], { id: 'log-123', type: 'entry', timestamp: new Date().toISOString(), is_outside: true });

      const req = createRequest({ 
        type: 'entry', 
        lat: -12.0430, 
        lng: -77.0428 
      });

      const response = await POST(req);
      const data = await response.json();

      // La marcación debe seguir funcionando
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });
  });

  describe('Validación de secuencia', () => {
    const validProfile = { 
      id: 'worker-123', 
      role: 'worker', 
      status: 'active', 
      branch_id: 'branch-1', 
      company_id: 'comp-1',
      full_name: 'Juan Pérez',
      dni: '12345678',
    };
    const validBranch = { 
      id: 'branch-1', 
      name: 'Sede Principal', 
      lat: -12.0464, 
      lng: -77.0428, 
      radius_meters: 100,
      is_active: true,
    };

    it('debe advertir si la secuencia no es la esperada', async () => {
      setupFullFlow(validProfile, validBranch, [{ type: 'entry' }], { id: 'log-123', type: 'entry', timestamp: new Date().toISOString(), is_outside: false });

      const req = createRequest({ 
        type: 'entry', 
        lat: -12.0460, 
        lng: -77.0428 
      });

      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.warning).toContain('Secuencia esperada: lunch_start');
    });

    it('no debe advertir si es la primera marcación', async () => {
      setupFullFlow(validProfile, validBranch, [], { id: 'log-123', type: 'entry', timestamp: new Date().toISOString(), is_outside: false });

      const req = createRequest({ 
        type: 'entry', 
        lat: -12.0460, 
        lng: -77.0428 
      });

      const response = await POST(req);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.warning).toBeUndefined();
    });
  });
});