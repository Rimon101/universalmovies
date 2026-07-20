async function handleRegister(e) {
    if (e) e.preventDefault();
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorMsg = document.getElementById('errorMsg');
    const successMsg = document.getElementById('successMsg');
    errorMsg.classList.remove('show'); successMsg.classList.remove('show');

    if (!fullName || !email || !username || !password || !confirmPassword) { errorMsg.textContent = 'Please fill in all fields'; errorMsg.classList.add('show'); return; }
    if (password.length < 6) { errorMsg.textContent = 'Password must be at least 6 characters'; errorMsg.classList.add('show'); return; }
    if (password !== confirmPassword) { errorMsg.textContent = 'Passwords do not match'; errorMsg.classList.add('show'); return; }

    try {
        const submitBtn = document.querySelector('.auth-submit');
        submitBtn.textContent = 'Registering...'; submitBtn.disabled = true;

        const usernameSnapshot = await db.collection('users').where('username', '==', username).get();
        if (!usernameSnapshot.empty) {
            errorMsg.textContent = 'Username already taken'; errorMsg.classList.add('show');
            submitBtn.textContent = 'Register'; submitBtn.disabled = false; return;
        }

        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        await db.collection('users').doc(userCredential.user.uid).set({
            fullName, email, username,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            balance: 0, tasksCompleted: 0, earnToday: 0, earnYesterday: 0, earnTotal: 0,
            honorPoints: 2, vipLevel: 'VIP 1'
        });

        successMsg.textContent = 'Account created! Redirecting to login...'; successMsg.classList.add('show');
        setTimeout(() => { window.location.href = '../login/login.html'; }, 2000);

    } catch (error) {
        const submitBtn = document.querySelector('.auth-submit');
        submitBtn.textContent = 'Register'; submitBtn.disabled = false;
        errorMsg.textContent = error.code === 'auth/email-already-in-use' ? 'Email already registered'
            : error.code === 'auth/weak-password' ? 'Password is too weak'
            : 'Failed to create account: ' + error.message;
        errorMsg.classList.add('show');
    }
}
