import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCIZdDUa5nzKuQAGgt3KzviZrhbCG_VE7k",
  authDomain: "gen-lang-client-0100496495.firebaseapp.com",
  projectId: "gen-lang-client-0100496495",
  storageBucket: "gen-lang-client-0100496495.firebasestorage.app",
  messagingSenderId: "351340916400",
  appId: "1:351340916400:web:7c60917aa4d9f43df55575"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
