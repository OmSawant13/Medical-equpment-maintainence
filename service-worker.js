// MedCare Scheduler Service Worker
const CACHE_NAME = 'medcare-scheduler-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/technician.html',
    '/styles.css',
    '/technician-styles.css',
    '/script.js',
    '/technician-script.js',
    '/manifest.json',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
];

// Install event
self.addEventListener('install', (event) => {
    console.log('Service Worker: Install');
    event.waitUntil(
        caches.open(CACHE_NAME)
        .then((cache) => {
            console.log('Service Worker: Caching files');
            return cache.addAll(urlsToCache);
        })
        .catch((error) => {
            console.error('Service Worker: Cache failed', error);
        })
    );
});

// Activate event
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activate');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Clearing old cache');
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Fetch event
self.addEventListener('fetch', (event) => {
    console.log('Service Worker: Fetch', event.request.url);

    // Skip cross-origin requests
    if (!event.request.url.startsWith(self.location.origin) &&
        !event.request.url.includes('firebase') &&
        !event.request.url.includes('googleapis') &&
        !event.request.url.includes('cdnjs')) {
        return;
    }

    event.respondWith(
        caches.match(event.request)
        .then((response) => {
            // Return cached version or fetch from network
            if (response) {
                console.log('Service Worker: Serving from cache', event.request.url);
                return response;
            }

            console.log('Service Worker: Fetching from network', event.request.url);
            return fetch(event.request)
                .then((response) => {
                    // Check if valid response
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }

                    // Clone the response
                    const responseToCache = response.clone();

                    // Add to cache
                    caches.open(CACHE_NAME)
                        .then((cache) => {
                            cache.put(event.request, responseToCache);
                        });

                    return response;
                })
                .catch((error) => {
                    console.error('Service Worker: Fetch failed', error);

                    // Return offline page for navigation requests
                    if (event.request.mode === 'navigate') {
                        return caches.match('/index.html');
                    }

                    throw error;
                });
        })
    );
});

// Background sync for offline data
self.addEventListener('sync', (event) => {
    console.log('Service Worker: Background sync', event.tag);

    if (event.tag === 'background-sync') {
        event.waitUntil(
            // Sync offline data when connection is restored
            syncOfflineData()
        );
    }
});

// Push notification handling
self.addEventListener('push', (event) => {
    console.log('Service Worker: Push received');

    const options = {
        body: event.data ? event.data.text() : 'New maintenance task assigned',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [{
                action: 'explore',
                title: 'View Task',
                icon: '/icons/icon-72x72.png'
            },
            {
                action: 'close',
                title: 'Close',
                icon: '/icons/icon-72x72.png'
            }
        ]
    };

    event.waitUntil(
        self.registration.showNotification('MedCare Scheduler', options)
    );
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
    console.log('Service Worker: Notification click', event.action);

    event.notification.close();

    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/technician.html')
        );
    }
});

// Helper function to sync offline data
async function syncOfflineData() {
    try {
        // Get offline data from IndexedDB
        const offlineData = await getOfflineData();

        if (offlineData && offlineData.length > 0) {
            console.log('Service Worker: Syncing offline data', offlineData.length, 'items');

            // Sync each offline item
            for (const item of offlineData) {
                try {
                    await syncOfflineItem(item);
                } catch (error) {
                    console.error('Service Worker: Failed to sync item', item, error);
                }
            }

            // Clear offline data after successful sync
            await clearOfflineData();
            console.log('Service Worker: Offline data synced successfully');
        }
    } catch (error) {
        console.error('Service Worker: Sync failed', error);
    }
}

// Helper function to get offline data from IndexedDB
async function getOfflineData() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('medcare-offline', 1);

        request.onerror = () => reject(request.error);

        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['offline-data'], 'readonly');
            const store = transaction.objectStore('offline-data');
            const getAllRequest = store.getAll();

            getAllRequest.onsuccess = () => resolve(getAllRequest.result);
            getAllRequest.onerror = () => reject(getAllRequest.error);
        };

        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains('offline-data')) {
                db.createObjectStore('offline-data', { keyPath: 'id', autoIncrement: true });
            }
        };
    });
}

// Helper function to sync individual offline item
async function syncOfflineItem(item) {
    // This would make the actual API call to sync the data
    // Implementation depends on your specific data structure
    console.log('Service Worker: Syncing item', item);
}

// Helper function to clear offline data
async function clearOfflineData() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('medcare-offline', 1);

        request.onerror = () => reject(request.error);

        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['offline-data'], 'readwrite');
            const store = transaction.objectStore('offline-data');
            const clearRequest = store.clear();

            clearRequest.onsuccess = () => resolve();
            clearRequest.onerror = () => reject(clearRequest.error);
        };
    });
}

// Message handling for communication with main thread
self.addEventListener('message', (event) => {
    console.log('Service Worker: Message received', event.data);

    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }

    if (event.data && event.data.type === 'CACHE_URLS') {
        event.waitUntil(
            caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(event.data.urls);
            })
        );
    }
});

// Periodic background sync (if supported)
self.addEventListener('periodicsync', (event) => {
    console.log('Service Worker: Periodic sync', event.tag);

    if (event.tag === 'maintenance-sync') {
        event.waitUntil(
            syncOfflineData()
        );
    }
});

// Error handling
self.addEventListener('error', (event) => {
    console.error('Service Worker: Error', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
    console.error('Service Worker: Unhandled promise rejection', event.reason);
});