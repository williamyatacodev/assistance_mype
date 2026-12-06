// Service Worker para Asistencia Perú - PWA Offline-First con IndexedDB
// Cachea assets estáticos y permite marcación offline con sincronización posterior

const CACHE_NAME = 'asistencia-peru-v2';
const STATIC_ASSETS = [
  '/',
  '/worker/punch',
  '/login',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
];

const API_CACHE_NAME = 'asistencia-api-v2';

// Configuración de reintentos
const MAX_RETRIES = 5;
const BASE_DELAY_MS = 1000; // 1 segundo base
const MAX_DELAY_MS = 60000; // 1 minuto máximo

// Instalación: cachear assets estáticos
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Cacheando assets estáticos');
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activación: limpiar caches antiguos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME && name !== API_CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch: estrategia Cache First para assets, Network First para API
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Solo manejar requests del mismo origen
  if (url.origin !== location.origin) {
    return;
  }

  // API routes: Network First con fallback a cache
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirstThenCache(request));
    return;
  }

  // Assets estáticos: Cache First
  if (request.method === 'GET') {
    event.respondWith(cacheFirstThenNetwork(request));
    return;
  }

  // POST/PUT/DELETE: intentar red, guardar para sincronización si falla
  if (['POST', 'PUT', 'DELETE'].includes(request.method)) {
    event.respondWith(networkFirstWithOfflineFallback(request));
    return;
  }
});

// Estrategia Cache First para assets
async function cacheFirstThenNetwork(request) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    // Fallback para páginas HTML
    if (request.headers.get('accept')?.includes('text/html')) {
      return caches.match('/') || new Response('Offline', { status: 503 });
    }
    throw error;
  }
}

// Estrategia Network First para API
async function networkFirstThenCache(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(API_CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) {
      return cached;
    }
    return new Response(JSON.stringify({ error: 'Offline', offline: true }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// Network First con guardado offline para mutaciones
async function networkFirstWithOfflineFallback(request) {
  try {
    const response = await fetch(request);
    return response;
  } catch (error) {
    // Guardar request para sincronización posterior
    if (request.method === 'POST' && request.url.includes('/api/attendance/punch')) {
      await saveOfflinePunch(request);
      return new Response(JSON.stringify({ 
        success: true, 
        offline: true, 
        message: 'Marcación guardada offline. Se sincronizará al recuperar conexión.' 
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    throw error;
  }
}

// ===== INDEXEDDB PARA ALMACENAMIENTO OFFLINE =====

// Inicializar base de datos
let dbPromise = null;

async function getDB() {
  if (!dbPromise) {
    const { openDB } = await import('idb');
    dbPromise = openDB('asistencia-offline', 1, {
      upgrade(db) {
        // Store para punches offline
        if (!db.objectStoreNames.contains('offline-punches')) {
          const store = db.createObjectStore('offline-punches', { keyPath: 'id', autoIncrement: true });
          store.createIndex('timestamp', 'timestamp');
          store.createIndex('synced', 'synced');
        }
        // Store para deduplicación (hash de request)
        if (!db.objectStoreNames.contains('punch-dedupe')) {
          db.createObjectStore('punch-dedupe', { keyPath: 'hash' });
        }
      },
    });
  }
  return dbPromise;
}

// Generar hash simple para deduplicación
async function generateRequestHash(request) {
  const body = await request.clone().text();
  const data = `${request.method}:${request.url}:${body}:${Date.now().toString().slice(0, -3)}`;
  const encoder = new TextEncoder();
  const buffer = await crypto.subtle.digest('SHA-256', encoder.encode(data));
  return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// Verificar si ya existe (deduplicación)
async function isDuplicate(hash) {
  const db = await getDB();
  const existing = await db.get('punch-dedupe', hash);
  return !!existing;
}

// Marcar como enviado (deduplicación)
async function markAsSent(hash) {
  const db = await getDB();
  await db.put('punch-dedupe', { hash, timestamp: Date.now() });
  // Limpiar entradas antiguas (> 24h)
  const all = await db.getAll('punch-dedupe');
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  for (const entry of all) {
    if (entry.timestamp < cutoff) {
      await db.delete('punch-dedupe', entry.hash);
    }
  }
}

// Guardar punch offline en IndexedDB
async function saveOfflinePunch(request) {
  try {
    const body = await request.clone().text();
    const hash = await generateRequestHash(request);
    
    // Verificar duplicados
    if (await isDuplicate(hash)) {
      console.log('[SW] Punch duplicado detectado, omitiendo:', hash);
      return;
    }
    
    const punchData = {
      body,
      url: request.url,
      timestamp: Date.now(),
      retries: 0,
      lastError: null,
      synced: false,
    };
    
    const db = await getDB();
    await db.put('offline-punches', punchData);
    await markAsSent(hash);
    console.log('[SW] Punch guardado offline en IndexedDB');
  } catch (error) {
    console.error('[SW] Error guardando punch offline:', error);
  }
}

// Calcular delay exponencial con jitter
function calculateDelay(attempt) {
  const delay = Math.min(BASE_DELAY_MS * Math.pow(2, attempt), MAX_DELAY_MS);
  const jitter = delay * 0.1 * Math.random(); // 10% jitter
  return Math.floor(delay + jitter);
}

// Sincronizar punches offline con reintentos exponenciales
async function syncOfflinePunches() {
  const db = await getDB();
  const punches = await db.getAllFromIndex('offline-punches', 'synced', false);
  
  if (punches.length === 0) {
    console.log('[SW] No hay punches pendientes de sincronizar');
    return;
  }
  
  console.log(`[SW] Sincronizando ${punches.length} punches offline...`);
  
  for (const punch of punches) {
    try {
      const response = await fetch(punch.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: punch.body,
      });
      
      if (response.ok) {
        // Marcar como sincronizado
        await db.put('offline-punches', { ...punch, synced: true });
        console.log('[SW] Punch sincronizado exitosamente:', punch.id);
        
        // Notificar a clientes
        self.clients.matchAll().then(clients => {
          clients.forEach(client => {
            client.postMessage({ 
              type: 'PUNCH_SYNCED', 
              punchId: punch.id 
            });
          });
        });
      } else if (response.status === 409) {
        // Conflicto - ya existe en servidor, marcar como sincronizado
        await db.put('offline-punches', { ...punch, synced: true });
        console.log('[SW] Punch ya existía en servidor (409), marcado como sincronizado');
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      // Incrementar reintentos con backoff exponencial
      const newRetries = punch.retries + 1;
      
      if (newRetries >= MAX_RETRIES) {
        // Máximo de reintentos alcanzado, mantener para reintento manual
        await db.put('offline-punches', { 
          ...punch, 
          retries: newRetries,
          lastError: error.message,
          lastAttempt: Date.now(),
        });
        console.error('[SW] Máximo de reintentos alcanzado para punch:', punch.id, error);
      } else {
        // Programar reintento con delay exponencial
        const delay = calculateDelay(newRetries);
        await db.put('offline-punches', { 
          ...punch, 
          retries: newRetries,
          lastError: error.message,
          nextRetry: Date.now() + delay,
        });
        console.log(`[SW] Error sincronizando, reintento ${newRetries}/${MAX_RETRIES} en ${delay}ms:`, error.message);
      }
    }
  }
}

// Reintentar punches fallidos que ya pasó su tiempo de espera
async function retryFailedPunches() {
  const db = await getDB();
  const allPunches = await db.getAll('offline-punches');
  const now = Date.now();
  
  for (const punch of allPunches) {
    if (!punch.synced && punch.nextRetry && punch.nextRetry <= now && punch.retries < MAX_RETRIES) {
      try {
        const response = await fetch(punch.url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: punch.body,
        });
        
        if (response.ok) {
          await db.put('offline-punches', { ...punch, synced: true });
          console.log('[SW] Punch reintentado exitosamente:', punch.id);
        } else if (response.status === 409) {
          await db.put('offline-punches', { ...punch, synced: true });
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch (error) {
        const newRetries = punch.retries + 1;
        if (newRetries >= MAX_RETRIES) {
          await db.put('offline-punches', { 
            ...punch, 
            retries: newRetries,
            lastError: error.message,
            lastAttempt: now,
          });
        } else {
          const delay = calculateDelay(newRetries);
          await db.put('offline-punches', { 
            ...punch, 
            retries: newRetries,
            lastError: error.message,
            nextRetry: now + delay,
          });
        }
      }
    }
  }
}

// Sincronización periódica (background sync)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-punches') {
    event.waitUntil(syncOfflinePunches());
  }
});

// Notificar a clientes cuando hay conexión
self.addEventListener('online', () => {
  console.log('[SW] Conexión restaurada, sincronizando...');
  self.clients.matchAll().then((clients) => {
    clients.forEach((client) => {
      client.postMessage({ type: 'ONLINE' });
    });
  });
  // Intentar sincronizar inmediatamente
  syncOfflinePunches();
});

// Escuchar mensajes de clientes
self.addEventListener('message', (event) => {
  if (event.data?.type === 'FORCE_SYNC') {
    console.log('[SW] Sincronización forzada solicitada');
    syncOfflinePunches();
  }
  
  if (event.data?.type === 'GET_OFFLINE_STATUS') {
    getDB().then(db => {
      db.getAll('offline-punches').then(punches => {
        const pending = punches.filter(p => !p.synced).length;
        const failed = punches.filter(p => !p.synced && p.retries >= MAX_RETRIES).length;
        event.ports[0].postMessage({ pending, failed, total: punches.length });
      });
    });
  }
});

// Sincronización periódica cada 5 minutos cuando hay conexión
setInterval(() => {
  if (navigator.onLine) {
    syncOfflinePunches();
    retryFailedPunches();
  }
}, 5 * 60 * 1000);