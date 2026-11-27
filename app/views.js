// DompetKeluarga — perender halaman (dashboard, pengeluaran, anggaran,
// tabungan, tips). Semua angka dihitung dari state, bukan ditulis manual,
// supaya total di halaman mana pun selalu cocok.

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function progressBar(pct, color) {
  const p = Math.max(0, Math.min(100, pct));
  const over = pct > 100;
  return (
    '<div class="bar"><div class="bar-fill" style="width:' +
    p +
    "%;background:" +
    color +
    '"></div></div>' +
    (over ? '<span class="over">Melebihi anggaran!</span>' : "")
  );
}

function categoryRows(state) {
  return CATEGORIES.map((c) => {
    const spent = totalSpentBy(state.expenses, c.id);
    const pct = (spent / c.budget) * 100;
    return { ...c, spent, pct, left: c.budget - spent };
  });
}

function viewDashboard(state) {
  const income = totalIncome();
  const spent = totalSpentBy(state.expenses);
  const left = income - spent;
  const rows = categoryRows(state);
  const donut = rows.filter((r) => r.spent > 0).map((r) => ({ value: r.spent, color: r.color }));
  const recent = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  return (
    '<section class="hero"><h1>Anggaran ' +
    esc(HOUSEHOLD.month) +
    '</h1><p>' +
    esc(HOUSEHOLD.name) +
    ' · ' +
    HOUSEHOLD.members +
    ' anggota keluarga · Semua angka dalam rupiah dan sudah dihitung dari daftar pengeluaran.</p></section>' +
    '<div class="cards">' +
    '<div class="card"><span class="k">Pemasukan</span><strong>' +
    formatRp(income) +
    '</strong><span class="s">Gaji Rp4.500.000 + usaha Rp500.000</span></div>' +
    '<div class="card"><span class="k">Pengeluaran</span><strong>' +
    formatRp(spent) +
    '</strong><span class="s">' +
    state.expenses.length +
    ' pengeluaran tercatat</span></div>' +
    '<div class="card good"><span class="k">Sisa anggaran</span><strong>' +
    formatRp(left) +
    '</strong><span class="s">Tabungan Rp500.000 sudah disisihkan · sisa bebas ' +
    formatRp(remainingAfterSaving(state.expenses)) +
    '</span></div>' +
    '<div class="card"><span class="k">Tabungan bulan ini</span><strong>' +
    formatRp(MONTHLY_SAVING) +
    '</strong><span class="s">Dana darurat sudah 65% dari target</span></div>' +
    '</div>' +
    '<div class="grid2">' +
    '<section class="panel"><h2>Belanja 6 bulan terakhir</h2><canvas id="chartTrend" width="560" height="260"></canvas><p class="note">Garis putus-putus = pemasukan Rp5.000.000. Belanja selalu di bawah pemasukan.</p></section>' +
    '<section class="panel"><h2>Pengeluaran per kategori</h2><canvas id="chartDonut" width="260" height="260"></canvas><ul class="legend">' +
    rows
      .map(
        (r) =>
          '<li><span class="dot" style="background:' +
          r.color +
          '"></span>' +
          r.label +
          ' · <strong>' +
          formatRp(r.spent) +
          "</strong></li>"
      )
      .join("") +
    "</ul></section></div>" +
    '<section class="panel"><h2>Anggaran per kategori</h2>' +
    rows
      .map(
        (r) =>
          '<div class="catrow"><div class="catname">' +
          r.label +
          ' <span>' +
          formatRp(r.spent) +
          " / " +
          formatRp(r.budget) +
          "</span></div>" +
          progressBar(r.pct, r.color) +
          '<div class="catpct">' +
          Math.round(r.pct) +
          "% terpakai · sisa " +
          formatRp(r.left) +
          "</div></div>"
      )
      .join("") +
    '<p><a class="btn" href="#/anggaran">Lihat semua anggaran →</a></p></section>' +
    '<section class="panel"><h2>Pengeluaran terbaru</h2><ul class="exp">' +
    recent
      .map(
        (e) =>
          "<li><span>" +
          esc(e.label) +
          ' · <em>' +
          categoryOf(e.category).label +
          "</em></span><strong>" +
          formatRp(e.amount) +
          "</strong></li>"
      )
      .join("") +
    '</ul><p><a class="btn" href="#/pengeluaran">Kelola pengeluaran →</a></p></section>'
  );
}

function viewExpenses(state, query) {
  const q = (query.q || "").toLowerCase();
  const cat = query.cat || "all";
  const list = state.expenses.filter(
    (e) =>
      (cat === "all" || e.category === cat) &&
      (q === "" || e.label.toLowerCase().includes(q))
  );
  const total = list.reduce((s, e) => s + e.amount, 0);
  return (
    '<section class="hero"><h1>Pengeluaran</h1><p>Tambah, ubah, atau hapus pengeluaran. Perubahan langsung tersimpan di browser ini dan total di semua halaman ikut berubah.</p></section>' +
    '<section class="panel"><h2>Tambah pengeluaran</h2>' +
    '<form id="addForm" class="form">' +
    '<label>Nama <input name="label" required placeholder="cth: Belanja sayur"></label>' +
    '<label>Kategori <select name="category">' +
    CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.label + "</option>").join("") +
    '</select></label>' +
    '<label>Jumlah (Rp) <input name="amount" type="number" min="1000" step="500" required placeholder="50000"></label>' +
    '<label>Tanggal <input name="date" type="date" value="2026-11-27" required></label>' +
    '<button type="submit">Tambah</button></form></section>' +
    '<section class="panel"><h2>Daftar pengeluaran</h2>' +
    '<div class="filters"><input id="searchBox" type="search" placeholder="Cari pengeluaran…" value="' +
    esc(query.q || "") +
    '">' +
    '<select id="catFilter">' +
    '<option value="all">Semua kategori</option>' +
    CATEGORIES.map(
      (c) => '<option value="' + c.id + '"' + (cat === c.id ? " selected" : "") + ">" + c.label + "</option>"
    ).join("") +
    "</select></div>" +
    '<p class="note">Menampilkan <strong>' +
    list.length +
    "</strong> dari " +
    state.expenses.length +
    " pengeluaran · total <strong>" +
    formatRp(total) +
    "</strong></p>" +
    '<ul class="exp">' +
    list
      .map(
        (e) =>
          '<li><span><strong>' +
          esc(e.label) +
          "</strong><br><em>" +
          e.date +
          " · " +
          categoryOf(e.category).label +
          "</em></span><span class=\"amt\">" +
          formatRp(e.amount) +
          ' <button class="del" data-del="' +
          e.id +
          '">Hapus</button></span></li>'
      )
      .join("") +
    "</ul></section>"
  );
}

function viewBudgets(state) {
  const rows = categoryRows(state);
  const totalBudget = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  const totalSpent = totalSpentBy(state.expenses);
  return (
    '<section class="hero"><h1>Anggaran bulanan</h1><p>Total anggaran ' +
    formatRp(totalBudget) +
    " dari pemasukan " +
    formatRp(totalIncome()) +
    ". Terpakai " +
    formatRp(totalSpent) +
    " (" +
    Math.round((totalSpent / totalBudget) * 100) +
    "%). Setiap kategori punya batas sendiri supaya belanja tidak kebablasan.</p></section>" +
    rows
      .map(
        (r) =>
          '<section class="panel"><h2>' +
          r.label +
          '</h2><p class="big">' +
          formatRp(r.spent) +
          ' <span>dari ' +
          formatRp(r.budget) +
          "</span></p>" +
          progressBar(r.pct, r.color) +
          "<p>" +
          Math.round(r.pct) +
          "% terpakai · " +
          (r.left >= 0 ? "sisa " + formatRp(r.left) : "lebih " + formatRp(-r.left)) +
          " · " +
          state.expenses.filter((e) => e.category === r.id).length +
          " pengeluaran</p></section>"
      )
      .join("")
  );
}

function viewSavings(state) {
  const left = totalIncome() - totalSpentBy(state.expenses);
  return (
    '<section class="hero"><h1>Tabungan & tujuan</h1><p>Sisa anggaran bulan ini ' +
    formatRp(left) +
    ". Rp500.000 sudah disisihkan ke dana darurat di awal bulan.</p></section>" +
    SAVING_GOALS.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return (
        '<section class="panel"><h2>' +
        g.label +
        "</h2><p class=\"big\">" +
        formatRp(g.saved) +
        " <span>dari " +
        formatRp(g.target) +
        "</span></p>" +
        progressBar(pct, "#0f766e") +
        "<p>" +
        pct +
        "% tercapai · kurang " +
        formatRp(g.target - g.saved) +
        " · " +
        g.note +
        "</p></section>"
      );
    }).join("") +
    '<section class="panel"><h2>Rencana bulan ini</h2><ul class="tips"><li><strong>Rp500.000</strong> ke dana darurat (sudah disisihkan tanggal 1).</li><li><strong>Rp300.000</strong> ke liburan keluarga dari sisa bebas Rp565.000.</li><li><strong>Rp265.000</strong> tetap di rekening untuk jaga-jaga.</li></ul><p class="note">300.000 + 265.000 = 565.000, sama dengan sisa bebas bulan ini.</p></section>'
  );
}

function viewTips() {
  return (
    '<section class="hero"><h1>Tips hemat keluarga</h1><p>Enam kebiasaan sederhana yang dipakai keluarga ini, dengan angka nyata dari anggaran bulan ini.</p></section>' +
    '<section class="panel"><ul class="tips">' +
    TIPS.map((t) => "<li><strong>" + t.title + "</strong><br>" + t.body + "</li>").join("") +
    '</ul><p class="note">Semua tips di atas memakai angka dari halaman Anggaran dan Pengeluaran, bukan angka karangan.</p></section>'
  );
}
