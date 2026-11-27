// DompetKeluarga — grafik kanvas yang digambar sendiri (tanpa library).
// Dua grafik: batang tren belanja 6 bulan dan donat pembagian per kategori.

function drawBarChart(canvas, data, incomeLine) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const padL = 58;
  const padB = 26;
  const padT = 14;
  const padR = 10;
  const maxV = Math.max(incomeLine, ...data.map((d) => d.spent)) * 1.08;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  ctx.clearRect(0, 0, w, h);
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillStyle = "#475569";
  ctx.textAlign = "right";
  // Garis pemasukan.
  const yIncome = padT + plotH * (1 - incomeLine / maxV);
  ctx.strokeStyle = "#b45309";
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(padL, yIncome);
  ctx.lineTo(w - padR, yIncome);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#b45309";
  ctx.textAlign = "left";
  ctx.fillText("Pemasukan Rp5 jt", padL + 4, yIncome - 5);
  // Grid dan label sumbu.
  ctx.textAlign = "right";
  ctx.fillStyle = "#64748b";
  for (let i = 0; i <= 4; i++) {
    const v = (maxV / 4) * i;
    const y = padT + plotH * (1 - v / maxV);
    ctx.strokeStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText((v / 1000000).toFixed(1) + " jt", padL - 6, y + 4);
  }
  // Batang.
  const slot = plotW / data.length;
  const barW = Math.min(44, slot * 0.6);
  ctx.textAlign = "center";
  data.forEach((d, i) => {
    const bh = plotH * (d.spent / maxV);
    const x = padL + slot * i + (slot - barW) / 2;
    const y = padT + plotH - bh;
    ctx.fillStyle = i === data.length - 1 ? "#0f766e" : "#5eead4";
    ctx.fillRect(x, y, barW, bh);
    ctx.fillStyle = "#134e4a";
    ctx.fillText((d.spent / 1000000).toFixed(2), x + barW / 2, y - 5);
    ctx.fillStyle = "#475569";
    ctx.fillText(d.month, x + barW / 2, h - 8);
  });
}

function drawDonut(canvas, slices) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2 - 14;
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total <= 0) return;
  ctx.clearRect(0, 0, w, h);
  let a = -Math.PI / 2;
  slices.forEach((s) => {
    const span = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a, a + span);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    a += span;
  });
  // Lubang tengah.
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Total", cx, cy - 4);
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillStyle = "#475569";
  ctx.fillText(formatRp(total), cx, cy + 15);
}
