let currentBal = 0;
let userDataCache = null;

requireAuth((user) => {
    listenSystemConfig((sys) => { if (sys.siteName) document.getElementById("sitePageTitle").textContent = "Withdrawal - " + sys.siteName; });
    listenUserData((data) => {
        if (data) {
            userDataCache = data;
            
            // Proactive Guard: If wallet is not bound, redirect to bind-wallet
            if (!data.walletAddress || data.walletAddress.trim() === "") {
                showCustomAlert("Please bind your withdrawal wallet address first.", () => {
                    window.location.href = "../bind-wallet/bind-wallet.html";
                });
                return;
            }

            currentBal = parseFloat(data.balance || 0);
            document.querySelector('.balance-card .amount').textContent = '$' + currentBal.toFixed(2);
            if (data.walletType) document.getElementById('withdrawMethod').value = data.walletType;
            if (data.walletAddress) document.getElementById('walletAddress').value = data.walletAddress;
        }
    });

});

function setAmount(amount) {
    document.getElementById('withdrawAmount').value = amount;
    document.querySelectorAll('.amount-presets button').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent === '$' + amount || (btn.textContent === 'All' && amount >= currentBal)) btn.classList.add('active');
    });
}

document.querySelectorAll('.amount-presets button').forEach(btn => {
    if (btn.textContent === 'All') btn.onclick = function () { setAmount(Math.floor(currentBal)); };
});

async function submitWithdrawal() {
    if (!userDataCache) return;
    const btn = document.querySelector('.submit-btn.withdraw');
    btn.textContent = 'Processing...'; btn.disabled = true;

    const amount = parseFloat(document.getElementById('withdrawAmount').value);
    const method = document.getElementById('withdrawMethod').value;
    const address = document.getElementById('walletAddress').value;
    const password = document.getElementById('securityPassword').value;

    if (!amount || amount < 100) { showCustomAlert('Minimum $100.00'); resetBtn(); return; }
    if (amount > currentBal) { showCustomAlert('Insufficient balance. Available: $' + currentBal.toFixed(2)); resetBtn(); return; }
    if (!method || !address) { showCustomAlert('Please configure your Wallet in Profile Settings first.'); resetBtn(); return; }
    if (!password) { showCustomAlert('Please enter your withdraw password'); resetBtn(); return; }
    if (userDataCache.withdrawPassword && password !== userDataCache.withdrawPassword) { showCustomAlert('Incorrect withdraw password!'); resetBtn(); return; }

    try {
        await db.collection('withdrawals').add({
            username: userDataCache.username, amount: parseFloat(amount),
            status: 'Pending', method, wallet: address,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        const transactions = userDataCache.transactions || [];
        transactions.push({ type: 'Withdrawal Request (Pending)', amount, date: new Date() });
        await updateUserData({ transactions });

        showCustomAlert('Withdrawal of $' + amount.toFixed(2) + ' submitted!\nWaiting for admin approval.', () => {
            window.location.href = '../home/index.html';
        });
    } catch (error) { showCustomAlert('Error: ' + error.message); resetBtn(); }

    function resetBtn() { btn.textContent = 'Confirm Withdrawal'; btn.disabled = false; }
}
