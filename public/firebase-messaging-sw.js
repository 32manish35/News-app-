/* eslint-disable no-undef */
importScripts(
  "https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js"
);

const firebaseConfig = {
  // 🔴 PASTE YOUR KEYS HERE AGAIN
  apiKey: "AIzaSyDAPmaieN8faPiFMIH73_pb0mNwnqt8I-o",
  authDomain: "newsproject-da7ae.firebaseapp.com",
  projectId: "newsproject-da7ae",
  storageBucket: "newsproject-da7ae.firebasestorage.app",
  messagingSenderId: "87642839332",
  appId: "1:87642839332:web:204b2e30e1267e24d2fbb1",
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Received background message ",
    payload
  );
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/vite.svg",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
