import { App } from './App.js';

document.addEventListener('DOMContentLoaded', () => {
    // Inisialisasi Aplikasi 3D
    const app = new App();

    // Referensi Elemen UI
    const spinBtn = document.getElementById('spin-btn');
    const winnerModal = document.getElementById('winner-modal');
    const winnerNameEl = document.getElementById('winner-name');
    const closeModalBtn = document.getElementById('close-modal');

    // Event Handler Tombol Putar
    spinBtn.addEventListener('click', () => {
        const started = app.spin();
        if (started) {
            spinBtn.disabled = true;
            spinBtn.textContent = "SEDANG MEMUTAR...";
        }
    });

    // Event Listener saat putaran selesai (dari App.js)
    window.addEventListener('spin-finished', (e) => {
        const winnerName = e.detail;
        
        // Tampilkan Modal
        winnerNameEl.textContent = winnerName;
        winnerModal.classList.remove('hidden');
        
        // Reset Tombol
        spinBtn.disabled = false;
        spinBtn.textContent = "PUTAR RODA";
    });

    // Tutup Modal
    closeModalBtn.addEventListener('click', () => {
        winnerModal.classList.add('hidden');
    });
});
