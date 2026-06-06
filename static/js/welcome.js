// Confetti animation on welcome page
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(launchConfetti, 300);
});

function launchConfetti() {
    const container = document.getElementById('confetti');
    const colors = ['#00e5ff', '#00ff88', '#7c3aed', '#ff4488', '#ffee00', '#ffffff'];
    const count = 120;

    for (let i = 0; i < count; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';

        const color = colors[Math.floor(Math.random() * colors.length)];
        const left = Math.random() * 100;
        const delay = Math.random() * 3;
        const duration = 2.5 + Math.random() * 2.5;
        const size = 6 + Math.random() * 10;
        const isCircle = Math.random() > 0.5;

        piece.style.cssText = `
            left: ${left}%;
            background: ${color};
            width: ${size}px;
            height: ${isCircle ? size : size * 0.4}px;
            border-radius: ${isCircle ? '50%' : '2px'};
            animation-delay: ${delay}s;
            animation-duration: ${duration}s;
        `;
        container.appendChild(piece);

        // Remove after animation
        setTimeout(() => piece.remove(), (delay + duration + 0.5) * 1000);
    }
}
