//setting firebase
const firebaseApp = firebase.initializeApp({ 
    apiKey: "AIzaSyBx9vgfnV8iNe2FJ2R2nOHemXeyGOyqUW4",
    authDomain: "login-48d33.firebaseapp.com",
    projectId: "login-48d33",
    storageBucket: "login-48d33.firebasestorage.app",
    messagingSenderId: "894189910667",
    appId: "1:894189910667:web:ca89d4ef1adc0802d3328e",
    measurementId: "G-PE7SCC08QH"
 });
const db = firebaseApp.firestore();
const auth = firebaseApp.auth();

// Show authentication modal
function showAuthForm() {
    document.getElementById("authModal").style.display = "block";
}
  
// Hide authentication modal
function hideAuthForm() {
    document.getElementById("authModal").style.display = "none";
}

function handleLogin(){
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    firebase.auth().signInWithEmailAndPassword(email, password)
    .then((result) => {
    // Signed in
    hideAuthForm();
    confirmBooking();
    // ...
  })
  .catch((error) => alert("Login failed: "+error.message));
}

function handleSignup(){
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    firebase.auth().createUserWithEmailAndPassword(email, password)
    .then((result) => {
    // Signed in 
    hideAuthForm();
    confirmBooking();
    // ...
    })
    .catch((error) => alert("Login failed: "+error.message));
}

function logout() {
    firebase.auth().signOut().then(() => {
        alert("Logged out!");
        location.reload(); // Or redirect if needed
    });
}
firebase.auth().onAuthStateChanged(user => {
    if (user) {
        document.getElementById("userDisplay").innerText = `Logged in as: ${user.email}`;
    }
});

firebase.auth().onAuthStateChanged((user) => {
    if (user) {
        hideAuthForm();  //Hide modal after login
        console.log("Logged in as:", user.email);
    }
});

// Expose to global scope
window.showAuthForm = showAuthForm;
window.hideAuthForm = hideAuthForm;
window.handleLogin = handleLogin;
window.handleSignup = handleSignup;
window.logout = logout;