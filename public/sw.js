/**
 * Service Worker for MandarinPro PWA
 * 
 * Features:
 * - Offline caching for core app functionality
 * - Audio file caching for pronunciation practice
 * - Push notification handling
 * - Background sync for offline progress
 * - Automatic updates
 */

const CACHE_NAME = 'mandarin-pro-v1'
const RUNTIME_CACHE = 'mandarin-runtime'

// Core assets to cache for offline functionality
const CORE_ASSETS = [
  '/',
  '/offline',
  '/manifest.json',
  '/favicon.ico',
  '/icon-192x192.png',
  '/icon-512x512.png'
]

// API endpoints to cache
const API_CACHE_PATTERNS = [
  /\/api\/auth/,
  /\/api\/tts/,
  /\/api\/user\/progress/,
  /\/api\/lessons/
]

// Install event - cache core assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Caching core assets')
        return cache.addAll(CORE_ASSETS)
      })
      .then(() => {
        console.log('Service worker installed')
        return self.skipWaiting()
      })
  )
})

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((cacheName) => {
            return cacheName.startsWith('mandarin-') && cacheName !== CACHE_NAME
          })
          .map((cacheName) => {
            console.log('Deleting old cache:', cacheName)
            return caches.delete(cacheName)
          })
      )
    }).then(() => {
      console.log('Service worker activated')
      return self.clients.claim()
    })
  )
})

// Fetch event - handle requests with caching strategy
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Handle different types of requests
  if (request.mode === 'navigate') {
    // HTML pages - cache first, fallback to offline page
    event.respondWith(handleNavigationRequest(request))
  } else if (request.destination === 'audio') {
    // Audio files - cache first for offline pronunciation practice
    event.respondWith(handleAudioRequest(request))
  } else if (API_CACHE_PATTERNS.some(pattern => pattern.test(url.pathname))) {
    // API requests - network first, fallback to cache
    event.respondWith(handleAPIRequest(request))
  } else if (request.destination === 'image' || request.destination === 'font') {
    // Static assets - cache first
    event.respondWith(handleStaticRequest(request))
  } else {
    // Default - network first
    event.respondWith(handleDefaultRequest(request))
  }
})

// Navigation requests - cache first with offline fallback
async function handleNavigationRequest(request: Request) {
  try {
    const cache = await caches.open(CACHE_NAME)
    const cachedResponse = await cache.match(request)
    
    if (cachedResponse) {
      return cachedResponse
    }

    const networkResponse = await fetch(request)
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone())
    }
    
    return networkResponse
  } catch (error) {
    console.log('Navigation request failed, serving offline page')
    const cache = await caches.open(CACHE_NAME)
    return cache.match('/offline') || new Response('Offline - MandarinPro', {
      status: 200,
      headers: { 'Content-Type': 'text/html' }
    })
  }
}

// Audio requests - cache first for offline pronunciation practice
async function handleAudioRequest(request: Request) {
  try {
    const cache = await caches.open(RUNTIME_CACHE)
    const cachedResponse = await cache.match(request)
    
    if (cachedResponse) {
      return cachedResponse
    }

    const networkResponse = await fetch(request)
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone())
    }
    
    return networkResponse
  } catch (error) {
    console.log('Audio request failed:', error)
    return new Response('Audio not available offline', { status: 503 })
  }
}

// API requests - network first with cache fallback
async function handleAPIRequest(request: Request) {
  try {
    const networkResponse = await fetch(request)
    
    if (networkResponse.ok) {
      const cache = await caches.open(RUNTIME_CACHE)
      cache.put(request, networkResponse.clone())
    }
    
    return networkResponse
  } catch (error) {
    console.log('API request failed, trying cache')
    const cache = await caches.open(RUNTIME_CACHE)
    const cachedResponse = await cache.match(request)
    
    if (cachedResponse) {
      return cachedResponse
    }
    
    return new Response('Offline - Data not available', { status: 503 })
  }
}

// Static assets - cache first
async function handleStaticRequest(request: Request) {
  const cache = await caches.open(RUNTIME_CACHE)
  const cachedResponse = await cache.match(request)
  
  if (cachedResponse) {
    return cachedResponse
  }

  try {
    const networkResponse = await fetch(request)
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone())
    }
    return networkResponse
  } catch (error) {
    console.log('Static request failed:', error)
    return new Response('Asset not available', { status: 503 })
  }
}

// Default requests - network first
async function handleDefaultRequest(request: Request) {
  try {
    return await fetch(request)
  } catch (error) {
    console.log('Network request failed, trying cache')
    const cache = await caches.open(RUNTIME_CACHE)
    return cache.match(request) || new Response('Offline - Content not available', { status: 503 })
  }
}

// Push notification handling
self.addEventListener('push', (event) => {
  console.log('Push notification received')
  
  const data = event.data?.json() || {}
  const title = data.title || 'MandarinPro'
  const options = {
    body: data.body || 'Time for your daily practice!',
    icon: '/icon-192x192.png',
    badge: '/icon-72x72.png',
    vibrate: [200, 100, 200],
    data: {
      url: data.url || '/',
      lessonId: data.lessonId
    },
    actions: [
      {
        action: 'practice',
        title: 'Practice Now',
        icon: '/icon-72x72.png'
      },
      {
        action: 'later',
        title: 'Remind Later',
        icon: '/icon-72x72.png'
      }
    ]
  }

  event.waitUntil(
    self.registration.showNotification(title, options)
  )
})

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const { action, notification } = event
  const { data } = notification

  if (action === 'practice') {
    // Open the app and navigate to practice
    event.waitUntil(
      clients.openWindow(data.url || '/practice')
    )
  } else if (action === 'later') {
    // Schedule another notification for later
    // This would typically integrate with a scheduling system
    console.log('User chose to be reminded later')
  } else {
    // Default action - open the app
    event.waitUntil(
      clients.openWindow(data.url || '/')
    )
  }
})

// Background sync for offline progress
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-progress') {
    event.waitUntil(syncOfflineProgress())
  }
})

async function syncOfflineProgress() {
  try {
    // Get offline progress from IndexedDB or cache
    const cache = await caches.open(RUNTIME_CACHE)
    const offlineProgress = await cache.match('/offline-progress')
    
    if (offlineProgress) {
      const progressData = await offlineProgress.json()
      
      // Sync with server
      const response = await fetch('/api/user/sync-progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(progressData)
      })

      if (response.ok) {
        // Clear offline progress after successful sync
        await cache.delete('/offline-progress')
        console.log('Offline progress synced successfully')
      }
    }
  } catch (error) {
    console.error('Failed to sync offline progress:', error)
  }
}

// Message handling for communication between app and service worker
self.addEventListener('message', (event) => {
  const { type, data } = event.data

  switch (type) {
    case 'CACHE_AUDIO':
      // Cache audio files for offline pronunciation practice
      cacheAudioFiles(data.urls)
      break
    
    case 'SYNC_PROGRESS':
      // Store progress data for background sync
      storeOfflineProgress(data)
      break
    
    case 'GET_OFFLINE_STATUS':
      // Respond with offline status
      event.ports[0].postMessage({
        offlineReady: true,
        cacheSize: 'unknown' // Could implement cache size calculation
      })
      break
    
    default:
      console.log('Unknown message type:', type)
  }
})

async function cacheAudioFiles(urls: string[]) {
  try {
    const cache = await caches.open(RUNTIME_CACHE)
    const cachePromises = urls.map(url => {
      return fetch(url)
        .then(response => {
          if (response.ok) {
            return cache.put(url, response)
          }
        })
        .catch(error => {
          console.error(`Failed to cache audio file ${url}:`, error)
        })
    })
    
    await Promise.all(cachePromises)
    console.log('Audio files cached successfully')
  } catch (error) {
    console.error('Failed to cache audio files:', error)
  }
}

async function storeOfflineProgress(progressData: any) {
  try {
    const cache = await caches.open(RUNTIME_CACHE)
    const response = new Response(JSON.stringify(progressData), {
      headers: { 'Content-Type': 'application/json' }
    })
    
    await cache.put('/offline-progress', response)
    console.log('Offline progress stored')
    
    // Register background sync
    if ('sync' in self.registration) {
      await self.registration.sync.register('sync-progress')
    }
  } catch (error) {
    console.error('Failed to store offline progress:', error)
  }
}

// Periodic background sync for lesson updates
if ('periodicSync' in self.registration) {
  self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'update-lessons') {
      event.waitUntil(updateLessonCache())
    }
  })
}

async function updateLessonCache() {
  try {
    const response = await fetch('/api/lessons/latest')
    if (response.ok) {
      const cache = await caches.open(RUNTIME_CACHE)
      cache.put('/api/lessons/latest', response.clone())
      console.log('Lesson cache updated')
    }
  } catch (error) {
    console.error('Failed to update lesson cache:', error)
  }
}

console.log('MandarinPro Service Worker loaded')