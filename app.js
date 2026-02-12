import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// config
const firebaseConfig = {
  apiKey: "AIzaSyAmzY_MRy7B98R4N_xoQ8Wl09qNzHaLiu8",
  authDomain: "fire-post-93385.firebaseapp.com",
  projectId: "fire-post-93385",
  storageBucket: "fire-post-93385.firebasestorage.app",
  messagingSenderId: "685113746446",
  appId: "1:685113746446:web:75645d180ca79500a6485f",
  measurementId: "G-JRBBCS8V9L"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

//  HTML
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const postSection = document.getElementById('post-section');
const authSection = document.getElementById('auth-section');

// --- AUTHENTIFICATION ---
loginBtn.addEventListener('click', () => {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    signInWithEmailAndPassword(auth, email, password)
        .catch(() => createUserWithEmailAndPassword(auth, email, password));
});

logoutBtn.addEventListener('click', () => signOut(auth));

onAuthStateChanged(auth, (user) => {
    if (user) {
        authSection.style.display = 'none';
        postSection.style.display = 'block';
        logoutBtn.style.display = 'block';
        document.getElementById('user-display').innerText = user.email;
    } else {
        authSection.style.display = 'block';
        postSection.style.display = 'none';
        logoutBtn.style.display = 'none';
        document.getElementById('user-display').innerText = "";
    }
});

// --- PUBLICATION ---
const publishBtn = document.getElementById('publish-btn');
const inputMessage = document.getElementById('id_message');

publishBtn.addEventListener('click', async () => {
    const user = auth.currentUser;
    const text = inputMessage.value;

    if (user && text.trim() !== "") {
        try {
            await addDoc(collection(db, "messages"), {
                texte: text,                          // Contenu
                _id_user: user.uid,                   // uid
                email: user.email,                    // email
                date_publication: serverTimestamp()   // timestamp
            });
            inputMessage.value = "";
        } catch (e) { console.error(e); }
    }
});

// --- AFFICHAGE ---
const q = query(collection(db, "messages"), orderBy("date_publication", "desc"));

onSnapshot(q, (snapshot) => {
    const list = document.getElementById('messages-list');
    list.innerHTML = "";
    snapshot.forEach((doc) => {
        const data = doc.data();
        const date = data.date_publication ? data.date_publication.toDate().toLocaleTimeString() : "...";
        list.innerHTML += `
            <div class="message-card">
                 
                <div class="msg-info">
                    <b>${data.email.split('@')[0]}</b> <span>@${data._id_user.substring(0,5)} • ${date}</span>
                    <div class="msg-text">${data.texte}</div>
                </div>
            </div>
        `;
    });
});