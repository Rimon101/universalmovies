requireAuth((user) => {
    listenUserData((data) => {
        const historyList = document.getElementById('historyList');
        historyList.innerHTML = '';

        if (!data || !data.transactions || data.transactions.length === 0) {
            historyList.innerHTML = `<div class="form-container" style="text-align:center;padding:40px 20px;"><div style="font-size:40px;margin-bottom:10px;">📄</div><p style="color:#666;">No transactions found yet.</p></div>`;
            return;
        }

        const sorted = [...data.transactions].sort((a, b) => {
            const da = a.date && a.date.toDate ? a.date.toDate() : new Date(a.date || 0);
            const db2 = b.date && b.date.toDate ? b.date.toDate() : new Date(b.date || 0);
            return db2 - da;
        });

        sorted.forEach(tx => {
            const rawDate = tx.date && tx.date.toDate ? tx.date.toDate() : new Date(tx.date || 0);
            const date = rawDate.toLocaleString();
            const card = document.createElement('div');
            card.className = 'form-container';
            card.style.marginBottom = '12px';
            card.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:start;">
                    <div>
                        <div style="font-weight:600;color:#333;margin-bottom:4px;">${tx.type}</div>
                        <div style="font-size:12px;color:#888;">${date}</div>
                    </div>
                    <div style="font-weight:700;color:${tx.amount > 0 ? '#2e7d32' : '#c62828'};">
                        ${tx.amount > 0 ? '+' : ''}$${Math.abs(tx.amount).toFixed(2)}
                    </div>
                </div>`;
            historyList.appendChild(card);
        });
    });
});
