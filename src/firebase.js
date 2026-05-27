
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyC2i94JVZRaMZ4KDHz9q9qdPL2ZSDypzaA",
  authDomain: "app-paperarts.firebaseapp.com",
  projectId: "app-paperarts",
  storageBucket: "app-paperarts.firebasestorage.app",
  messagingSenderId: "837048083922",
  appId: "1:837048083922:web:66367a7cf03856ed07540b",
  measurementId: "G-DQE8J3TMXW"
};

// 1. Inicializa app PRIMEIRO
const app = initializeApp(firebaseConfig)

// 2. Depois cria auth/db
const auth = getAuth(app)
const db = getFirestore(app)

// 3. Só depois exporta
export { auth, db }