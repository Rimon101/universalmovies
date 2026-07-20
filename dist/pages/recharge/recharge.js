let userDataCache = null;

requireAuth((user) => {
    listenSystemConfig((sys) => {
        if (sys.siteName) document.getElementById("sitePageTitle").textContent = "Recharge - " + sys.siteName;
        if (sys.rechargeWallet) {
            document.getElementById('walletAddr').textContent = sys.rechargeWallet;
            document.getElementById('qrImage').src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${sys.rechargeWallet}`;
        }
    });
    listenUserData((data) => {
        if (data) {
            userDataCache = data;
            document.querySelector('.balance-card .amount').textContent = '$' + parseFloat(data.balance || 0).toFixed(2);
        }
    });
});

function copyAddress() {
    const addr = document.getElementById('walletAddr').textContent;
    if (addr === 'Loading...') return;
    navigator.clipboard.writeText(addr).then(() => {
        showCustomAlert('Wallet address copied to clipboard!');
    }).catch(() => {
        const textArea = document.createElement("textarea");
        textArea.value = addr;
        document.body.appendChild(textArea);
        textArea.select();
        try { document.execCommand('copy'); showCustomAlert('Wallet address copied to clipboard!'); } catch (e) { console.error(e); }
        document.body.removeChild(textArea);
    });
}
