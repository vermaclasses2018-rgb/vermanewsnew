// Firebase configuration and initialization with FCM support
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getDatabase } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';
import { getStorage } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';
import { getAnalytics } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js';
import { getMessaging, getToken, onMessage } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging.js';

const firebaseConfig = {
 apiKey: "AIzaSyByZS8LvJSA80uQluHmxXfkZj1_275UipY",
  authDomain: "vermanews26.firebaseapp.com",
  databaseURL: "https://vermanews26-default-rtdb.firebaseio.com",
  projectId: "vermanews26",
  storageBucket: "vermanews26.firebasestorage.app",
  messagingSenderId: "581467795220",
  appId: "1:581467795220:web:1a0d25e02c84b9942f1c01",
  measurementId: "G-TLRGHMFYZ3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);
const storage = getStorage(app);
const analytics = getAnalytics(app);

// Initialize Firebase Cloud Messaging
let messaging = null;
try {
  messaging = getMessaging(app);
  console.log('Firebase Messaging initialized');
} catch (error) {
  console.warn('Messaging not supported:', error);
}

// Export for global use
window.firebaseApp = app;
window.firebaseAuth = auth;
window.firebaseDatabase = database;
window.firebaseStorage = storage;
window.firebaseAnalytics = analytics;
window.firebaseMessaging = messaging;

// Request notification permission
export async function requestNotificationPermission() {
  if (!messaging) return null;
  
  try {
    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
      const token = await getToken(messaging, {
        vapidKey: 'YOUR_VAPID_KEY_HERE' // Replace with your key
      });
      
      if (token) {
        localStorage.setItem('fcm_token', token);
        return token;
      }
    }
  } catch (error) {
    console.error('FCM token error:', error);
  }
  
  return null;
}

// Handle foreground messages
if (messaging) {
  onMessage(messaging, (payload) => {
    console.log('Foreground message:', payload);
    
    if (payload.notification) {
      showNotification(
        payload.notification.title,
        payload.notification.body,
        payload.data?.url || '/'
      );
    }
  });
}

function showNotification(title, body, url) {
  if ('Notification' in window && Notification.permission === 'granted') {
    const notification = new Notification(title, {
      body: body,
      icon: '/logo.jpeg',
      tag: 'verma-news'
    });
    
    notification.onclick = () => {
      window.open(url, '_blank');
      notification.close();
    };
  }
}

console.log('Firebase initialized successfully');
