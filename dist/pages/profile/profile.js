requireAuth((firebaseUser) => {
    listenSystemConfig((sys) => {
        if (sys.siteName) document.getElementById("sitePageTitle").textContent = "Profile - " + sys.siteName;
    });

    listenUserData((data) => {
        if (data) {
            document.getElementById('displayUsername').textContent = data.username || 'User';
            document.getElementById('displayEmail').textContent = data.email || '';

            if (data.profilePic) {
                document.getElementById('defaultPic').style.display = 'none';
                document.getElementById('profilePicPreview').src = data.profilePic;
                document.getElementById('profilePicPreview').style.display = 'block';
            }
        }
    });
});

function handleAuthAction() {
    const user = getCurrentUser();
    if (user) {
        showCustomConfirm('Are you sure you want to log out?', () => {
            auth.signOut().then(() => { window.location.href = '../login/login.html'; });
        });
    } else {
        window.location.href = '../login/login.html';
    }
}

document.getElementById('profilePicContainer').addEventListener('click', () => {
    // In the dashboard, clicking the pic also takes you to edit profile
    window.location.href = 'edit-profile.html';
});
