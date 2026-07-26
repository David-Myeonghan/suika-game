const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#12101a';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#f2768a';
ctx.font = '16px sans-serif';
ctx.fillText('loading…', 20, 30);
