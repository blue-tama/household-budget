// DompetKeluarga — data contoh keluarga Indonesia, November 2026.
// Semua angka sengaja dibuat konsisten: total per kategori sama dengan jumlah
// pengeluarannya, dan sisa sama dengan pemasukan dikurangi pengeluaran.

const HOUSEHOLD = {
  name: "Keluarga Santoso",
  month: "November 2026",
  members: 4,
  incomes: [
    { label: "Gaji bulanan", amount: 4500000 },
    { label: "Usaha sampingan", amount: 500000 },
  ],
};

const CATEGORIES = [
  { id: "makanan", label: "Makanan", color: "#0f766e", budget: 1500000 },
  { id: "perumahan", label: "Perumahan", color: "#b45309", budget: 1200000 },
  { id: "transportasi", label: "Transportasi", color: "#1d4ed8", budget: 600000 },
  { id: "pendidikan", label: "Pendidikan", color: "#7c3aed", budget: 500000 },
  { id: "kesehatan", label: "Kesehatan", color: "#be185d", budget: 300000 },
  { id: "hiburan", label: "Hiburan", color: "#15803d", budget: 250000 },
  { id: "lainnya", label: "Lainnya", color: "#475569", budget: 150000 },
];

const SEED_EXPENSES = [
  { id: 1, date: "2026-11-02", label: "Belanja pasar", category: "makanan", amount: 450000 },
  { id: 2, date: "2026-11-05", label: "Belanja supermarket", category: "makanan", amount: 520000 },
  { id: 3, date: "2026-11-09", label: "Makan di luar", category: "makanan", amount: 180000 },
  { id: 4, date: "2026-11-14", label: "Jajan anak", category: "makanan", amount: 95000 },
  { id: 5, date: "2026-11-01", label: "Cicilan rumah", category: "perumahan", amount: 900000 },
  { id: 6, date: "2026-11-10", label: "Listrik", category: "perumahan", amount: 185000 },
  { id: 7, date: "2026-11-10", label: "Air", category: "perumahan", amount: 75000 },
  { id: 8, date: "2026-11-03", label: "Bensin", category: "transportasi", amount: 280000 },
  { id: 9, date: "2026-11-07", label: "Ojek online", category: "transportasi", amount: 150000 },
  { id: 10, date: "2026-11-12", label: "Parkir & tol", category: "transportasi", amount: 85000 },
  { id: 11, date: "2026-11-04", label: "SPP anak", category: "pendidikan", amount: 350000 },
  { id: 12, date: "2026-11-08", label: "Buku & alat tulis", category: "pendidikan", amount: 120000 },
  { id: 13, date: "2026-11-06", label: "Obat & vitamin", category: "kesehatan", amount: 110000 },
  { id: 14, date: "2026-11-15", label: "Periksa dokter", category: "kesehatan", amount: 150000 },
  { id: 15, date: "2026-11-05", label: "Langganan streaming", category: "hiburan", amount: 65000 },
  { id: 16, date: "2026-11-16", label: "Jalan-jalan keluarga", category: "hiburan", amount: 120000 },
  { id: 17, date: "2026-11-11", label: "Pulsa & internet", category: "lainnya", amount: 100000 },
];

// Tren belanja 6 bulan terakhir (total per bulan, rupiah).
const MONTHLY_TREND = [
  { month: "Jun", spent: 3620000 },
  { month: "Jul", spent: 3810000 },
  { month: "Agu", spent: 3745000 },
  { month: "Sep", spent: 3920000 },
  { month: "Okt", spent: 3870000 },
  { month: "Nov", spent: 3935000 },
];

const SAVING_GOALS = [
  { id: "darurat", label: "Dana darurat", target: 10000000, saved: 6500000, note: "Target 6 bulan pengeluaran pokok" },
  { id: "liburan", label: "Liburan keluarga", target: 3000000, saved: 1200000, note: "Rencana ke pantai akhir tahun" },
  { id: "sekolah", label: "Pendidikan anak", target: 2000000, saved: 800000, note: "Biaya masuk tahun ajaran baru" },
];

const TIPS = [
  { title: "Pakai aturan 50/30/20", body: "50% kebutuhan, 30% keinginan, 20% tabungan. Keluarga ini sudah di 78,7% kebutuhan, 4,7% hiburan — masih ada ruang menabung." },
  { title: "Belanja mingguan, bukan harian", body: "Belanja pasar sekali seminggu dengan daftar belanja mengurangi jajan impulsif. Makanan bulan ini Rp1.245.000 dari anggaran Rp1.500.000." },
  { title: "Pisahkan dana darurat", body: "Simpan di rekening berbeda supaya tidak terpakai. Target dana darurat keluarga ini Rp10.000.000, sudah 65%." },
  { title: "Cek tagihan rutin tiap tanggal 10", body: "Listrik Rp185.000 dan air Rp75.000 dibayar tiap tanggal 10 — catat tanggalnya supaya tidak kena denda." },
  { title: "Bandingkan harga sebelum beli", body: "AirPods bukan kebutuhan, tapi untuk barang besar, bandingkan dulu di dua toko. Prinsip yang sama berlaku untuk elektronik rumah." },
  { title: "Sisihkan tabungan di awal bulan", body: "Rp500.000 disisihkan tanggal 1, sebelum uang sempat terpakai. Sisa bebas bulan ini Rp565.000." },
];

function formatRp(n) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

function totalIncome() {
  return HOUSEHOLD.incomes.reduce((s, x) => s + x.amount, 0);
}

function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[6];
}

function totalSpentBy(expenses, categoryId) {
  return expenses
    .filter((e) => (categoryId ? e.category === categoryId : true))
    .reduce((s, e) => s + e.amount, 0);
}

// Tabungan yang disisihkan di awal bulan, diambil dari sisa anggaran.
const MONTHLY_SAVING = 500000;

function remainingAfterSaving(expenses) {
  return totalIncome() - totalSpentBy(expenses) - MONTHLY_SAVING;
}
