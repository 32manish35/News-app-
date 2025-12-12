// src/firebase.js
import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  // Your same keys as before
  apiKey: "AIzaSyDAPmaieN8faPiFMIH73_pb0mNwnqt8I-o",
  authDomain: "newsproject-da7ae.firebaseapp.com",
  projectId: "newsproject-da7ae",
  storageBucket: "newsproject-da7ae.firebasestorage.app",
  messagingSenderId: "87642839332",
  appId: "1:87642839332:web:204b2e30e1267e24d2fbb1",
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export const requestPermission = async () => {
  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      console.log("Permission granted! Registering...");

      // 1. Register the worker
      const registration = await navigator.serviceWorker.register(
        "/firebase-messaging-sw.js"
      );

      // 🔴 2. CRITICAL FIX: Wait for the worker to be fully active
      // This forces the code to pause until the browser says "Okay, the worker is running"
      await navigator.serviceWorker.ready;

      console.log("Worker is ready. Getting token...");

      // 3. NOW it is safe to get the token
      const token = await getToken(messaging, {
        vapidKey:
          "BNOdC6jQm-FxPlDXH4zvN6umkbt5U9nWIVWMj4hNPEri6bv_sz0kfvFPeKhMthqmWyabz_7V7aF9M_JsZ0Eg9fU",
        serviceWorkerRegistration: registration,
      });

      console.log("Your User Token:", token);
      return token;
    } else {
      console.log("Permission denied");
    }
  } catch (error) {
    console.error("Error getting token:", error);
  }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      resolve(payload);
    });
  });
