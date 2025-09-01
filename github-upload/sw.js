// Prime Cleaning Group - Service Worker
// Enables offline functionality and app-like behavior

const CACHE_NAME = 'prime-cleaning-v1.0.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/privacy.html',
  '/assets/css/styles.css',
  '/assets/js/script.js',
  '/assets/images/prime-cleaning-logo-horizontal.svg',
  '/assets/images/prime-cleaning-logo-attractive.svg',
  '/assets/images/prime-cleaning-logo-square.svg',
  '/manifest.json',
  '/assets/icons/icon-192x192.png',
  '/assets/icons/icon-512x512.png',
  // Google Fonts
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap',
  'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  console.log('Prime Cleaning SW: Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Prime Cleaning SW: Caching app shell');
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.error('Prime Cleaning SW: Cache failed:', error);
        // Don't fail installation if caching fails
        return Promise.resolve();
      })
  );
  self.skipWaiting(); // Activate immediately
});

// Activate event - cleanup old caches
self.addEventListener('activate', (event) => {
  console.log('Prime Cleaning SW: Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Prime Cleaning SW: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim(); // Take control immediately
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // Skip cross-origin requests
  if (!event.request.url.startsWith(self.location.origin) && 
      !event.request.url.startsWith('https://fonts.googleapis.com') &&
      !event.request.url.startsWith('https://fonts.gstatic.com')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version if available
        if (response) {
          console.log('Prime Cleaning SW: Serving from cache:', event.request.url);
          return response;
        }

        // Otherwise fetch from network
        console.log('Prime Cleaning SW: Fetching from network:', event.request.url);
        return fetch(event.request)
          .then((response) => {
            // Don't cache non-successful responses
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response for caching
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              })
              .catch((error) => {
                console.error('Prime Cleaning SW: Cache put failed:', error);
              });

            return response;
          })
          .catch((error) => {
            console.error('Prime Cleaning SW: Fetch failed:', error);
            
            // Return offline page for navigation requests
            if (event.request.destination === 'document') {
              return caches.match('/index.html');
            }
            
            // For other requests, return a basic offline response
            return new Response('Offline - Prime Cleaning Group app is not available right now. Please check your internet connection.', {
              status: 503,
              statusText: 'Service Unavailable',
              headers: new Headers({
                'Content-Type': 'text/plain'
              })
            });
          });
      })
  );
});

// Background sync for form submissions when offline
self.addEventListener('sync', (event) => {
  if (event.tag === 'quote-form-sync') {
    console.log('Prime Cleaning SW: Syncing quote form...');
    event.waitUntil(syncQuoteForm());
  }
});

// Push notifications (for future use)
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body || 'You have a new message from Prime Cleaning Group',
      icon: '/assets/icons/icon-192x192.png',
      badge: '/assets/icons/icon-96x96.png',
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: data.primaryKey || '1'
      },
      actions: [
        {
          action: 'explore',
          title: 'View Details',
          icon: '/assets/icons/icon-96x96.png'
        },
        {
          action: 'close',
          title: 'Close',
          icon: '/assets/icons/icon-96x96.png'
        }
      ]
    };

    event.waitUntil(
      self.registration.showNotification(data.title || 'Prime Cleaning Group', options)
    );
  }
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Helper function for syncing quote forms
async function syncQuoteForm() {
  try {
    // Get stored form data
    const cache = await caches.open('prime-cleaning-forms');
    const requests = await cache.keys();
    
    for (const request of requests) {
      if (request.url.includes('quote-form')) {
        try {
          // Attempt to submit the form
          const response = await fetch(request);
          if (response.ok) {
            // Remove from cache if successful
            await cache.delete(request);
            console.log('Prime Cleaning SW: Form synced successfully');
          }
        } catch (error) {
          console.error('Prime Cleaning SW: Form sync failed:', error);
        }
      }
    }
  } catch (error) {
    console.error('Prime Cleaning SW: Sync process failed:', error);
  }
}

// Update notification
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

console.log('Prime Cleaning SW: Service Worker loaded successfully');
