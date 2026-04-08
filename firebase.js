
const firebaseConfig = {
  apiKey: "AIzaSyAHj9qJMpqelWVCGn_5J4atHhpaNbYmLi0",
  authDomain: "duitopiaa.firebaseapp.com",
  databaseURL: "https://duitopiaa-default-rtdb.firebaseio.com",
  projectId: "duitopiaa",
  storageBucket: "duitopiaa.firebasestorage.app",
  messagingSenderId: "876464531175",
  appId: "1:876464531175:web:44678d4ba1882df66be442"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
} else {
  firebase.app();
}

const auth = firebase.auth();
const db = firebase.database();