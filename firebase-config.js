// Replace every value below with the configuration from Firebase Console > Project settings > Your apps.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCOLeKDR13Er1rz1v9em_LcKpAkbzRynyY",
  authDomain: "store-9187f.firebaseapp.com.firebaseapp.com",
  projectId: "store-9187f",
  appId: "1:787712854768:web:db34eb91e5ee88e315d035"
};
window.firebaseReady = !!(window.FIREBASE_CONFIG.apiKey && !window.FIREBASE_CONFIG.apiKey.startsWith("YOUR_"));
if (window.firebaseReady) firebase.initializeApp(window.FIREBASE_CONFIG);
