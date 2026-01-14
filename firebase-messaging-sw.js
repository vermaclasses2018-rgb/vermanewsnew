// Firebase Cloud Messaging Service Worker
// This file must be in the root directory (/)

importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// Initialize Firebase in service worker
firebase.initializeApp({
  apiKey: "AIzaSyByZS8LvJSA80uQluHmxXfkZj1_275UipY",
  authDomain: "vermanews26.firebaseapp.com",
  databaseURL: "https://vermanews26-default-rtdb.firebaseio.com",
  projectId: "vermanews26",
  storageBucket: "vermanews26.firebasestorage.app",
  messagingSenderId: "581467795220",
  appId: "1:581467795220:web:1a0d25e02c84b9942f1c01",
  measurementId: "G-TLRGHMFYZ3"
});

// Retrieve an instance of Firebase Messaging
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message:', payload);
  
  const notificationTitle = payload.notification?.title || 'VERMA NEWS';
  const notificationOptions = {
    body: payload.notification?.body || 'New update available',
    icon: '/logo.jpeg',
    badge: '/logo.jpeg',
    tag: 'verma-news-notification',
    data: {
      url: payload.data?.url || '/',
      click_action: payload.data?.click_action || '/'
    },
    requireInteraction: false,
    vibrate: [200, 100, 200]
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Notification clicked:', event);
  
  event.notification.close();
  
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Check if there's already a window open
        for (const client of clientList) {
          if (client.url === urlToOpen && 'focus' in client) {
            return client.focus();
          }
        }
        // Open new window if no matching window found
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});
