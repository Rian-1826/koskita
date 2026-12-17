// ========================
// Konfigurasi Login Demo & Kunci Penyimpanan (Sama dengan script.js)
// ========================
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'koskita2026'
};

const SESSION_KEY = 'koskita_admin_session';
const PENGAJUAN_KEY = 'koskita_pengajuan';
const CUSTOM_KOS_KEY = 'koskita_custom_kos';
const OVERRIDES_KEY = 'koskita_kos_overrides';
const VOUCHERS_KEY = 'koskita_vouchers';
const PESAN_KEY = 'koskita_pesan';

const DEFAULT_KOS_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80';

const DEFAULT_VOUCHERS = {
  MABAHAMAT: {
    tipe: 'nominal',
    nilai: 100000,
    syaratDurasi: 'bulan',
    keterangan: 'Potongan Rp 100.000 (khusus sewa bulanan)',
    aktif: true
  },
  SEWATAHUN15: {
    tipe: 'persen',
    nilai: 15,
    syaratDurasi: 'tahun',
    keterangan: 'Diskon tambahan 15% (khusus sewa tahunan)',
    aktif: true
  },
  KOSKITA50: {
    tipe: 'nominal',
    nilai: 50000,
    syaratDurasi: 'semua',
    keterangan: 'Potongan langsung Rp 50.000',
    aktif: true
  }
};

let baseJsonKos = [];
let filterStatusPengajuan = 'semua';
let toastTimer = null;

// ========================
// Helper Umum & Storage
// ========================
function formatRupiah(angka) {
  return 'Rp ' + Number(angka || 0).toLocaleString('id-ID');
}

function escapeHtml(teks) {
  return String(teks ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeUrl(url) {
  const val = String(url || '').trim();
  if (!val) return '';
  return /^https?:\/\//i.test(val) ? val : '';
}

function parseNomorWa(teks) {
  const match = String(teks || '').match(/(?:\+?62|0)8[\d\s-]{7,15}/);
  if (!match) return null;
  let digits = match[0].replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  return digits;
}

function parseKoordinat(val) {
  if (val == null || String(val).trim() === '') return null;
  const num = Number(String(val).trim().replace(',', '.'));
  return Number.isFinite(num) ? num : null;
}

function extractKoordinatDariTeks(teks) {
  const match = String(teks || '').match(/(-?\d+[.,]\d+)\s*,\s*(-?\d+[.,]\d+)/);
  if (!match) return { lat: '', lng: '' };
  return {
    lat: match[1].replace(',', '.'),
    lng: match[2].replace(',', '.')
  };
}

function showToast(pesan, jenis = 'sukses') {
  const toast = document.getElementById('admin-toast');
  toast.textContent = pesan;
  toast.className = 'fixed z-50 px-4 py-2.5 rounded-xl shadow-lg text-xs sm:text-sm font-semibold text-white';
  if (jenis === 'sukses') toast.classList.add('bg-emerald-600');
  else if (jenis === 'error') toast.classList.add('bg-red-600');
  else toast.classList.add('bg-gray-900');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3200);
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getPengajuan() {
  return readStorage(PENGAJUAN_KEY, []);
}

function savePengajuan(data) {
  localStorage.setItem(PENGAJUAN_KEY, JSON.stringify(data));
}

function getCustomKos() {
  return readStorage(CUSTOM_KOS_KEY, []);
}

function saveCustomKos(data) {
  localStorage.setItem(CUSTOM_KOS_KEY, JSON.stringify(data));
}

function getOverrides() {
  return readStorage(OVERRIDES_KEY, {});
}

function saveOverrides(data) {
  localStorage.setItem(OVERRIDES_KEY, JSON.stringify(data));
}

function getVouchers() {
  const stored = readStorage(VOUCHERS_KEY, null);
  return stored && typeof stored === 'object' ? stored : { ...DEFAULT_VOUCHERS };
}

function saveVouchers(data) {
  localStorage.setItem(VOUCHERS_KEY, JSON.stringify(data));
}

function getPesan() {
  return readStorage(PESAN_KEY, []);
}

function savePesan(data) {
  localStorage.setItem(PESAN_KEY, JSON.stringify(data));
}

// Gabungkan data-kos.json + overrides + kos tambahan menjadi 1 array terkelola
function getAllAdminKos() {
  const overrides = getOverrides();
  const customKos = getCustomKos();
  const hasil = [];

  baseJsonKos.forEach((kos) => {
    const ov = overrides[String(kos.id)];
    if (ov && ov.deleted) return;
    const merged = ov ? { ...kos, ...ov, harga: { ...(kos.harga || {}), ...(ov.harga || {}) } } : { ...kos };
    merged._sumber = 'json';
    merged._aktif = merged.aktif !== false;
    hasil.push(merged);
  });

  customKos.forEach((kos) => {
    hasil.push({
      ...kos,
      _sumber: 'custom',
      _aktif: kos.aktif !== false
    });
  });

  return hasil;
}

function getNextKosId() {
  const ids = [
    ...baseJsonKos.map((k) => Number(k.id) || 0),
    ...getCustomKos().map((k) => Number(k.id) || 0)
  ];
  return (ids.length ? Math.max(...ids) : 0) + 1;
}

function downloadJsonFile(namaFile, dataObj) {
  const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ========================
// 1. Login & Logout
// ========================
const loginView = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const loginForm = document.getElementById('login-form');
const loginUsername = document.getElementById('login-username');
const loginPassword = document.getElementById('login-password');
const togglePasswordBtn = document.getElementById('toggle-password-btn');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');

togglePasswordBtn.addEventListener('click', () => {
  const isPass = loginPassword.type === 'password';
  loginPassword.type = isPass ? 'text' : 'password';
  togglePasswordBtn.textContent = isPass ? 'Sembunyi' : 'Lihat';
});

function tampilkanDashboard() {
  loginView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  muatDataJsonBase();
}

function tampilkanLogin() {
  dashboardView.classList.add('hidden');
  loginView.classList.remove('hidden');
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  loginError.classList.add('hidden');

  const user = loginUsername.value.trim();
  const pass = loginPassword.value;

  if (user === ADMIN_CREDENTIALS.username && pass === ADMIN_CREDENTIALS.password) {
    sessionStorage.setItem(SESSION_KEY, 'active');
    loginForm.reset();
    tampilkanDashboard();
    showToast('Berhasil masuk sebagai Admin.');
  } else {
    loginError.textContent = 'Username atau password salah.';
    loginError.classList.remove('hidden');
  }
});

logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem(SESSION_KEY);
  tampilkanLogin();
});

// ========================
// 2. Muat data-kos.json Dasar
// ========================
async function muatDataJsonBase() {
  const errBanner = document.getElementById('katalog-error-banner');
  errBanner.classList.add('hidden');

  try {
    const res = await fetch('./data-kos.json');
    if (!res.ok) throw new Error('Status ' + res.status);
    baseJsonKos = await res.json();
  } catch (err) {
    console.error('Gagal memuat data-kos.json:', err);
    baseJsonKos = [];
    errBanner.classList.remove('hidden');
  }

  refreshSemua();
}

// ========================
// 3. Statistik & Sebaran Area
// ========================
function renderStats() {
  const semuaKos = getAllAdminKos();
  const kosAktif = semuaKos.filter((k) => k._aktif);
  const kosHiddenCount = semuaKos.length - kosAktif.length;
  const pengajuan = getPengajuan();
  const pendingCount = pengajuan.filter((p) => p.status === 'Menunggu Tinjauan').length;
  const totalKamar = kosAktif.reduce((acc, k) => acc + (Number(k.sisaKamar) || 0), 0);
  const kosPromo = kosAktif.filter((k) => (Number(k.diskonPersen) || 0) > 0).length;

  document.getElementById('stat-kos-aktif').textContent = kosAktif.length;
  document.getElementById('stat-kos-sub').textContent =
    kosHiddenCount > 0 ? `${kosHiddenCount} kos sedang disembunyikan` : 'Semua kos sedang tayang';
  document.getElementById('stat-pending').textContent = pendingCount;
  document.getElementById('stat-kamar').textContent = totalKamar;
  document.getElementById('stat-promo').textContent = kosPromo;

  // Sebaran Area
  const totalAktif = kosAktif.length || 1;
  const slawiCount = kosAktif.filter(
    (k) => (k.kampus || '').toLowerCase().includes('bhamada') || (k.kota || '').toLowerCase() === 'slawi'
  ).length;
  const tegalCount = kosAktif.filter(
    (k) => (k.kampus || '').toLowerCase().includes('harkat') || (k.kota || '').toLowerCase() === 'tegal'
  ).length;

  document.getElementById('area-slawi-label').textContent = `${slawiCount} kos`;
  document.getElementById('area-tegal-label').textContent = `${tegalCount} kos`;
  document.getElementById('area-slawi-bar').style.width = `${Math.round((slawiCount / totalAktif) * 100)}%`;
  document.getElementById('area-tegal-bar').style.width = `${Math.round((tegalCount / totalAktif) * 100)}%`;

  // Badge Tab
  const vouchers = getVouchers();
  const activeVoucherCount = Object.values(vouchers).filter((v) => v.aktif !== false).length;
  const unreadPesanCount = getPesan().filter((m) => m.status === 'Belum Dibaca').length;

  document.getElementById('tab-badge-pengajuan').textContent = pendingCount;
  document.getElementById('tab-badge-katalog').textContent = semuaKos.length;
  document.getElementById('tab-badge-voucher').textContent = activeVoucherCount;
  document.getElementById('tab-badge-pesan').textContent = unreadPesanCount;
}

// ========================
// 4. Navigasi Tab
// ========================
const tabButtons = document.querySelectorAll('.admin-tab-btn');
const panels = {
  pengajuan: document.getElementById('panel-pengajuan'),
  katalog: document.getElementById('panel-katalog'),
  voucher: document.getElementById('panel-voucher'),
  pesan: document.getElementById('panel-pesan')
};

function switchTab(tabName) {
  Object.entries(panels).forEach(([key, el]) => {
    el.classList.toggle('hidden', key !== tabName);
  });

  tabButtons.forEach((btn) => {
    const aktif = btn.dataset.tab === tabName;
    if (aktif) {
      btn.classList.remove('text-gray-600', 'font-medium', 'hover:bg-gray-100');
      btn.classList.add('bg-emerald-600', 'text-white', 'font-semibold', 'shadow-sm');
    } else {
      btn.classList.remove('bg-emerald-600', 'text-white', 'font-semibold', 'shadow-sm');
      btn.classList.add('text-gray-600', 'font-medium', 'hover:bg-gray-100');
    }
  });
}

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// ========================
// 5. Panel Pengajuan Kos
// ========================
const pengajuanList = document.getElementById('pengajuan-list');
const pengajuanFilterBtns = document.querySelectorAll('.pengajuan-filter-btn');

pengajuanFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterStatusPengajuan = btn.dataset.status;
    pengajuanFilterBtns.forEach((item) => {
      if (item === btn) {
        item.classList.remove('text-gray-600', 'font-medium', 'hover:bg-gray-100');
        item.classList.add('bg-emerald-600', 'text-white', 'font-semibold');
      } else {
        item.classList.remove('bg-emerald-600', 'text-white', 'font-semibold');
        item.classList.add('text-gray-600', 'font-medium', 'hover:bg-gray-100');
      }
    });
    renderPengajuan();
  });
});

function getBadgeStatusClass(status) {
  if (status === 'Disetujui') return 'bg-emerald-50 border-emerald-200 text-emerald-700';
  if (status === 'Ditolak') return 'bg-red-50 border-red-200 text-red-700';
  return 'bg-amber-50/50 border-amber-200 text-amber-700';
}

function renderPengajuan() {
  const semua = getPengajuan();
  const tampil = filterStatusPengajuan === 'semua'
    ? semua
    : semua.filter((item) => item.status === filterStatusPengajuan);

  if (tampil.length === 0) {
    pengajuanList.innerHTML = `
      <div class="lg:col-span-2 bg-white border border-gray-200 rounded-2xl py-12 px-4 text-center">
        <p class="font-outfit font-bold text-base text-gray-800">Tidak ada pengajuan di filter ini</p>
        <p class="text-xs text-gray-500 mt-1">Pengajuan baru dari form "Daftarkan Kos" di halaman utama akan muncul di sini.</p>
      </div>
    `;
    return;
  }

  pengajuanList.innerHTML = tampil.map((item) => {
    const foto = safeUrl(item.gambar);
    const waNomor = parseNomorWa(item.pemilik);
    const waRevisiUrl = waNomor
      ? `https://wa.me/${waNomor}?text=${encodeURIComponent(`Halo ${item.pemilik}, terkait pengajuan kos *${item.nama}* (Kode: ${item.id}) di KosKita, mohon bantuannya untuk melengkapi foto/detail tambahan agar segera bisa kami tayangkan. Terima kasih.`)}`
      : null;

    const hargaTeks = [
      item.harga?.jam ? `Jam: ${formatRupiah(item.harga.jam)}` : null,
      item.harga?.bulan ? `Bulan: ${formatRupiah(item.harga.bulan)}` : null,
      item.harga?.tahun ? `Tahun: ${formatRupiah(item.harga.tahun)}` : null
    ].filter(Boolean).join(' • ') || '-';

    const fasilitasHtml = (item.fasilitas || [])
      .map((f) => `<span class="px-2 py-0.5 bg-gray-100 text-gray-600 text-[11px] font-medium rounded-md">${escapeHtml(f)}</span>`)
      .join('');

    const mapsRaw = String(item.lokasiMaps || '').trim();
    const mapsHref = mapsRaw
      ? (/^https?:\/\//i.test(mapsRaw) ? mapsRaw : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsRaw)}`)
      : '';

    return `
      <article class="bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs flex flex-col justify-between space-y-4">
        <div class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold text-gray-500">${escapeHtml(item.id)} &bull; ${escapeHtml(item.tanggalPengajuan)}</span>
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${getBadgeStatusClass(item.status)}">
              ${escapeHtml(item.status)}
            </span>
          </div>

          <div class="flex gap-3 items-start">
            ${foto ? `<img src="${escapeHtml(foto)}" alt="${escapeHtml(item.nama)}" class="w-16 h-16 rounded-xl object-cover shrink-0 border border-gray-200">` : ''}
            <div class="min-w-0 flex-1">
              <h3 class="font-outfit font-bold text-base text-gray-900">${escapeHtml(item.nama)}</h3>
              <p class="text-xs font-semibold text-emerald-600">${escapeHtml(item.tipe)} &bull; ${escapeHtml(item.kampus)}</p>
              <p class="text-xs text-gray-500 mt-0.5">${escapeHtml(item.alamat)} (${escapeHtml(item.kota)})</p>
            </div>
          </div>

          <div class="bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs space-y-1">
            <p><span class="text-gray-500">Pemilik:</span> <span class="font-semibold text-gray-800">${escapeHtml(item.pemilik)}</span></p>
            <p><span class="text-gray-500">Harga:</span> <span class="font-semibold text-emerald-700">${hargaTeks}</span></p>
            <p><span class="text-gray-500">Kamar:</span> ${escapeHtml(item.sisaKamar)} &bull; <span class="text-gray-500">Diskon:</span> ${escapeHtml(item.diskonPersen || 0)}%</p>
            ${mapsHref ? `<p><a href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-emerald-600 hover:underline">Buka Lokasi Maps &rarr;</a></p>` : ''}
          </div>

          ${fasilitasHtml ? `<div class="flex flex-wrap gap-1.5">${fasilitasHtml}</div>` : ''}
          <p class="text-xs text-gray-600 leading-relaxed">${escapeHtml(item.deskripsi)}</p>
          ${item.catatanAdmin ? `<p class="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">Catatan Admin: ${escapeHtml(item.catatanAdmin)}</p>` : ''}
        </div>

        <div class="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
          ${item.status === 'Menunggu Tinjauan'
            ? `
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" data-id="${escapeHtml(item.id)}" class="btn-approve px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer">
                  Setujui &amp; Tayangkan
                </button>
                <button type="button" data-id="${escapeHtml(item.id)}" class="btn-reject px-3 py-1.5 bg-red-50 hover:bg-red-700 hover:text-white text-red-600 border border-red-200 text-xs font-semibold rounded-lg cursor-pointer">
                  Tolak
                </button>
              </div>
              ${waRevisiUrl ? `<a href="${waRevisiUrl}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold rounded-lg">Minta Revisi WA</a>` : ''}
            `
            : `
              <span class="text-xs text-gray-400">Sudah ditinjau</span>
              <button type="button" data-id="${escapeHtml(item.id)}" class="btn-hapus-pengajuan px-2.5 py-1 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-lg cursor-pointer">Hapus Riwayat</button>
            `
          }
        </div>
      </article>
    `;
  }).join('');
}

// Modal Setujui Pengajuan
const approveModal = document.getElementById('approve-modal');
const approveForm = document.getElementById('approve-form');
const closeApproveBtn = document.getElementById('close-approve-btn');
const btnCancelApprove = document.getElementById('btn-cancel-approve');

function tutupApproveModal() {
  approveModal.classList.add('hidden');
  approveModal.classList.remove('flex');
}

closeApproveBtn.addEventListener('click', tutupApproveModal);
btnCancelApprove.addEventListener('click', tutupApproveModal);
approveModal.addEventListener('click', (e) => {
  if (e.target === approveModal) tutupApproveModal();
});

approveForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const idPengajuan = document.getElementById('approve-id').value;
  const daftarPengajuan = getPengajuan();
  const target = daftarPengajuan.find((p) => p.id === idPengajuan);
  if (!target) return;

  const gambarInput = document.getElementById('approve-gambar').value.trim();
  const ratingVal = Number(document.getElementById('approve-rating').value) || 4.5;
  const latVal = parseKoordinat(document.getElementById('approve-lat').value);
  const lngVal = parseKoordinat(document.getElementById('approve-lng').value);

  const kosBaru = {
    id: getNextKosId(),
    nama: target.nama,
    tipe: target.tipe,
    kampus: target.kampus,
    kota: target.kota,
    alamat: target.alamat,
    pemilik: target.pemilik,
    sisaKamar: Number(target.sisaKamar) || 1,
    rating: Math.min(5, Math.max(1, ratingVal)),
    diskonPersen: Number(target.diskonPersen) || 0,
    harga: {
      jam: target.harga?.jam || null,
      bulan: target.harga?.bulan || null,
      tahun: target.harga?.tahun || null
    },
    fasilitas: target.fasilitas || [],
    gambar: safeUrl(gambarInput) || DEFAULT_KOS_IMG,
    deskripsi: target.deskripsi || '',
    aktif: true
  };

  if (latVal != null && lngVal != null) {
    kosBaru.lat = latVal;
    kosBaru.lng = lngVal;
  }

  const customList = getCustomKos();
  customList.unshift(kosBaru);
  saveCustomKos(customList);

  target.status = 'Disetujui';
  target.catatanAdmin = '';
  savePengajuan(daftarPengajuan);

  tutupApproveModal();
  refreshSemua();
  showToast(`"${kosBaru.nama}" disetujui & tayang di katalog!`);
});

// Modal Tolak Pengajuan
const rejectModal = document.getElementById('reject-modal');
const rejectForm = document.getElementById('reject-form');
const closeRejectBtn = document.getElementById('close-reject-btn');
const btnCancelReject = document.getElementById('btn-cancel-reject');

function tutupRejectModal() {
  rejectModal.classList.add('hidden');
  rejectModal.classList.remove('flex');
}

closeRejectBtn.addEventListener('click', tutupRejectModal);
btnCancelReject.addEventListener('click', tutupRejectModal);
rejectModal.addEventListener('click', (e) => {
  if (e.target === rejectModal) tutupRejectModal();
});

rejectForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const idPengajuan = document.getElementById('reject-id').value;
  const alasan = document.getElementById('reject-alasan').value.trim();

  const daftarPengajuan = getPengajuan();
  const target = daftarPengajuan.find((p) => p.id === idPengajuan);
  if (!target) return;

  target.status = 'Ditolak';
  target.catatanAdmin = alasan || 'Pengajuan belum memenuhi kriteria penayangan.';
  savePengajuan(daftarPengajuan);

  tutupRejectModal();
  refreshSemua();
  showToast(`Pengajuan "${target.nama}" ditolak.`, 'info');
});

// Delegasi klik kartu pengajuan
pengajuanList.addEventListener('click', (e) => {
  const btnApprove = e.target.closest('.btn-approve');
  if (btnApprove) {
    const item = getPengajuan().find((p) => p.id === btnApprove.dataset.id);
    if (!item) return;

    const coords = extractKoordinatDariTeks(item.lokasiMaps);
    document.getElementById('approve-id').value = item.id;
    document.getElementById('approve-nama-info').textContent = `${item.nama} (${item.tipe} • ${item.kampus})`;
    document.getElementById('approve-gambar').value = safeUrl(item.gambar);
    document.getElementById('approve-rating').value = '4.5';
    document.getElementById('approve-lat').value = coords.lat;
    document.getElementById('approve-lng').value = coords.lng;

    approveModal.classList.remove('hidden');
    approveModal.classList.add('flex');
    return;
  }

  const btnReject = e.target.closest('.btn-reject');
  if (btnReject) {
    const item = getPengajuan().find((p) => p.id === btnReject.dataset.id);
    if (!item) return;

    document.getElementById('reject-id').value = item.id;
    document.getElementById('reject-nama-info').textContent = `${item.nama} (${item.id})`;
    document.getElementById('reject-alasan').value = '';

    rejectModal.classList.remove('hidden');
    rejectModal.classList.add('flex');
    return;
  }

  const btnHapus = e.target.closest('.btn-hapus-pengajuan');
  if (btnHapus) {
    if (!confirm('Hapus riwayat pengajuan ini?')) return;
    savePengajuan(getPengajuan().filter((p) => p.id !== btnHapus.dataset.id));
    refreshSemua();
    showToast('Riwayat pengajuan dihapus.', 'info');
  }
});

// ========================
// 6. Panel Kelola Katalog Kos
// ========================
const katalogSearch = document.getElementById('katalog-search');
const katalogKampus = document.getElementById('katalog-kampus');
const katalogStatus = document.getElementById('katalog-status');
const katalogTbody = document.getElementById('katalog-tbody');

function renderKatalog() {
  const q = katalogSearch.value.trim().toLowerCase();
  const kFilter = katalogKampus.value;
  const sFilter = katalogStatus.value;

  const list = getAllAdminKos().filter((kos) => {
    const cocokQ = !q ||
      (kos.nama || '').toLowerCase().includes(q) ||
      (kos.alamat || '').toLowerCase().includes(q) ||
      (kos.pemilik || '').toLowerCase().includes(q);
    const kampusLower = (kos.kampus || '').toLowerCase();
    const cocokKampus = kFilter === 'all' ||
      (kFilter === 'bhamada' && kampusLower.includes('bhamada')) ||
      (kFilter === 'harkat' && kampusLower.includes('harkat'));
    const cocokStatus = sFilter === 'semua' ||
      (sFilter === 'aktif' && kos._aktif) ||
      (sFilter === 'nonaktif' && !kos._aktif);
    return cocokQ && cocokKampus && cocokStatus;
  });

  if (list.length === 0) {
    katalogTbody.innerHTML = `
      <tr>
        <td colspan="7" class="px-4 py-12 text-center text-gray-500">Tidak ada kos yang cocok dengan filter.</td>
      </tr>
    `;
    return;
  }

  katalogTbody.innerHTML = list.map((kos) => {
    const hargaUtama = kos.harga?.bulan
      ? `${formatRupiah(kos.harga.bulan)} / bln`
      : kos.harga?.tahun
        ? `${formatRupiah(kos.harga.tahun)} / thn`
        : kos.harga?.jam
          ? `${formatRupiah(kos.harga.jam)} / jam`
          : '-';

    const sumberTag = kos._sumber === 'custom'
      ? '<span class="ml-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[11px] font-semibold rounded-full">Baru</span>'
      : '';

    return `
      <tr class="border-b border-gray-100">
        <td class="px-4 py-3">
          <div class="font-semibold text-gray-900">${escapeHtml(kos.nama)}${sumberTag}</div>
          <div class="text-xs text-gray-500">${escapeHtml(kos.kampus)}</div>
        </td>
        <td class="px-4 py-3 whitespace-nowrap">${escapeHtml(kos.tipe)}</td>
        <td class="px-4 py-3 whitespace-nowrap font-semibold">${escapeHtml(kos.sisaKamar ?? 0)}</td>
        <td class="px-4 py-3 whitespace-nowrap font-semibold text-emerald-700">${hargaUtama}</td>
        <td class="px-4 py-3 whitespace-nowrap">${Number(kos.diskonPersen) > 0 ? `<span class="px-2 py-0.5 bg-red-50 text-red-600 font-semibold rounded-lg text-xs">${escapeHtml(kos.diskonPersen)}%</span>` : '-'}</td>
        <td class="px-4 py-3 whitespace-nowrap">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${kos._aktif ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-100 border-gray-200 text-gray-600'}">
            ${kos._aktif ? 'Aktif' : 'Disembunyikan'}
          </span>
        </td>
        <td class="px-4 py-3 whitespace-nowrap">
          <div class="flex items-center gap-1.5">
            <button type="button" data-id="${escapeHtml(kos.id)}" data-sumber="${kos._sumber}" class="btn-edit-kos px-2.5 py-1 bg-gray-100 hover:bg-gray-100 text-gray-800 border border-gray-200 text-xs font-semibold rounded-lg cursor-pointer">Edit</button>
            <button type="button" data-id="${escapeHtml(kos.id)}" data-sumber="${kos._sumber}" data-aktif="${kos._aktif}" class="btn-toggle-kos px-2.5 py-1 bg-amber-50/50 border border-amber-200 text-amber-700 text-xs font-semibold rounded-lg cursor-pointer">${kos._aktif ? 'Sembunyikan' : 'Tampilkan'}</button>
            <button type="button" data-id="${escapeHtml(kos.id)}" data-sumber="${kos._sumber}" class="btn-hapus-kos px-2.5 py-1 bg-red-50 hover:bg-red-700 hover:text-white text-red-600 border border-red-200 text-xs font-semibold rounded-lg cursor-pointer">Hapus</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

katalogSearch.addEventListener('input', renderKatalog);
katalogKampus.addEventListener('change', renderKatalog);
katalogStatus.addEventListener('change', renderKatalog);

// Modal Tambah / Edit Kos
const kosAdminModal = document.getElementById('kos-admin-modal');
const kosAdminForm = document.getElementById('kos-admin-form');
const kosAdminError = document.getElementById('kos-admin-error');
const btnTambahKos = document.getElementById('btn-tambah-kos');
const closeKosAdminBtn = document.getElementById('close-kos-admin-btn');
const btnCancelKosAdmin = document.getElementById('btn-cancel-kos-admin');

function tutupKosAdminModal() {
  kosAdminModal.classList.add('hidden');
  kosAdminModal.classList.remove('flex');
}

closeKosAdminBtn.addEventListener('click', tutupKosAdminModal);
btnCancelKosAdmin.addEventListener('click', tutupKosAdminModal);
kosAdminModal.addEventListener('click', (e) => {
  if (e.target === kosAdminModal) tutupKosAdminModal();
});

btnTambahKos.addEventListener('click', () => {
  kosAdminError.classList.add('hidden');
  kosAdminForm.reset();
  document.getElementById('kos-admin-modal-title').textContent = 'Tambah Kos Baru';
  document.getElementById('kos-edit-id').value = '';
  document.getElementById('kos-edit-sumber').value = '';
  document.getElementById('kos-rating').value = '4.5';
  document.getElementById('kos-diskon').value = '0';
  kosAdminModal.classList.remove('hidden');
  kosAdminModal.classList.add('flex');
});

katalogTbody.addEventListener('click', (e) => {
  const btnEdit = e.target.closest('.btn-edit-kos');
  if (btnEdit) {
    const id = Number(btnEdit.dataset.id);
    const sumber = btnEdit.dataset.sumber;
    const target = getAllAdminKos().find((k) => Number(k.id) === id && k._sumber === sumber);
    if (!target) return;

    kosAdminError.classList.add('hidden');
    document.getElementById('kos-admin-modal-title').textContent = `Edit Kos: ${target.nama}`;
    document.getElementById('kos-edit-id').value = String(target.id);
    document.getElementById('kos-edit-sumber').value = sumber;
    document.getElementById('kos-nama').value = target.nama || '';
    document.getElementById('kos-tipe').value = target.tipe || 'Putra';
    document.getElementById('kos-kampus').value = target.kampus || 'Universitas Bhamada Slawi';
    document.getElementById('kos-kota').value = target.kota || 'Slawi';
    document.getElementById('kos-alamat').value = target.alamat || '';
    document.getElementById('kos-pemilik').value = target.pemilik || '';
    document.getElementById('kos-sisa').value = target.sisaKamar ?? 0;
    document.getElementById('kos-rating').value = target.rating ?? 4.5;
    document.getElementById('kos-harga-jam').value = target.harga?.jam ?? '';
    document.getElementById('kos-harga-bulan').value = target.harga?.bulan ?? '';
    document.getElementById('kos-harga-tahun').value = target.harga?.tahun ?? '';
    document.getElementById('kos-diskon').value = target.diskonPersen ?? 0;
    document.getElementById('kos-fasilitas').value = (target.fasilitas || []).join(', ');
    document.getElementById('kos-gambar').value = target.gambar || '';
    document.getElementById('kos-lat').value = target.lat ?? target.latitude ?? target.koordinat?.lat ?? '';
    document.getElementById('kos-lng').value = target.lng ?? target.longitude ?? target.koordinat?.lng ?? '';
    document.getElementById('kos-deskripsi').value = target.deskripsi || '';

    kosAdminModal.classList.remove('hidden');
    kosAdminModal.classList.add('flex');
    return;
  }

  const btnToggle = e.target.closest('.btn-toggle-kos');
  if (btnToggle) {
    const id = Number(btnToggle.dataset.id);
    const sumber = btnToggle.dataset.sumber;
    const statusSaatIni = btnToggle.dataset.aktif === 'true';

    if (sumber === 'json') {
      const ov = getOverrides();
      ov[String(id)] = { ...(ov[String(id)] || {}), aktif: !statusSaatIni };
      saveOverrides(ov);
    } else {
      const custom = getCustomKos();
      const idx = custom.findIndex((k) => Number(k.id) === id);
      if (idx !== -1) {
        custom[idx].aktif = !statusSaatIni;
        saveCustomKos(custom);
      }
    }

    refreshSemua();
    showToast(!statusSaatIni ? 'Kos ditampilkan kembali.' : 'Kos disembunyikan dari katalog.', 'info');
    return;
  }

  const btnHapus = e.target.closest('.btn-hapus-kos');
  if (btnHapus) {
    if (!confirm('Hapus kos ini dari katalog?')) return;
    const id = Number(btnHapus.dataset.id);
    const sumber = btnHapus.dataset.sumber;

    if (sumber === 'json') {
      const ov = getOverrides();
      ov[String(id)] = { ...(ov[String(id)] || {}), deleted: true };
      saveOverrides(ov);
    } else {
      saveCustomKos(getCustomKos().filter((k) => Number(k.id) !== id));
    }

    refreshSemua();
    showToast('Kos berhasil dihapus.', 'info');
  }
});

kosAdminForm.addEventListener('submit', (e) => {
  e.preventDefault();
  kosAdminError.classList.add('hidden');

  const hJam = Number(document.getElementById('kos-harga-jam').value);
  const hBulan = Number(document.getElementById('kos-harga-bulan').value);
  const hTahun = Number(document.getElementById('kos-harga-tahun').value);

  const harga = {
    jam: hJam > 0 ? Math.round(hJam) : null,
    bulan: hBulan > 0 ? Math.round(hBulan) : null,
    tahun: hTahun > 0 ? Math.round(hTahun) : null
  };

  if (!harga.jam && !harga.bulan && !harga.tahun) {
    kosAdminError.textContent = 'Isi minimal satu tarif harga (jam, bulan, atau tahun).';
    kosAdminError.classList.remove('hidden');
    return;
  }

  const fasilitas = document.getElementById('kos-fasilitas').value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const payload = {
    nama: document.getElementById('kos-nama').value.trim(),
    tipe: document.getElementById('kos-tipe').value,
    kampus: document.getElementById('kos-kampus').value,
    kota: document.getElementById('kos-kota').value,
    alamat: document.getElementById('kos-alamat').value.trim(),
    pemilik: document.getElementById('kos-pemilik').value.trim(),
    sisaKamar: Math.max(0, Number(document.getElementById('kos-sisa').value) || 0),
    rating: Math.min(5, Math.max(1, Number(document.getElementById('kos-rating').value) || 4.5)),
    diskonPersen: Math.min(100, Math.max(0, Math.round(Number(document.getElementById('kos-diskon').value) || 0))),
    harga,
    fasilitas,
    gambar: safeUrl(document.getElementById('kos-gambar').value) || DEFAULT_KOS_IMG,
    deskripsi: document.getElementById('kos-deskripsi').value.trim()
  };

  const latVal = parseKoordinat(document.getElementById('kos-lat').value);
  const lngVal = parseKoordinat(document.getElementById('kos-lng').value);
  if (latVal != null && lngVal != null) {
    payload.lat = latVal;
    payload.lng = lngVal;
  }

  const editId = document.getElementById('kos-edit-id').value;
  const editSumber = document.getElementById('kos-edit-sumber').value;

  if (!editId) {
    const customList = getCustomKos();
    customList.unshift({ id: getNextKosId(), ...payload, aktif: true });
    saveCustomKos(customList);
    showToast(`Kos "${payload.nama}" ditambahkan.`);
  } else if (editSumber === 'json') {
    const ov = getOverrides();
    ov[editId] = { ...(ov[editId] || {}), ...payload };
    saveOverrides(ov);
    showToast(`Kos "${payload.nama}" diperbarui.`);
  } else {
    const customList = getCustomKos();
    const idx = customList.findIndex((k) => String(k.id) === editId);
    if (idx !== -1) {
      customList[idx] = { ...customList[idx], ...payload };
      saveCustomKos(customList);
      showToast(`Kos "${payload.nama}" diperbarui.`);
    }
  }

  tutupKosAdminModal();
  refreshSemua();
});

// ========================
// 7. Panel Voucher & Promo
// ========================
const voucherList = document.getElementById('voucher-list');
const voucherForm = document.getElementById('voucher-form');
const voucherError = document.getElementById('voucher-error');

function renderVouchers() {
  const vouchers = getVouchers();
  const entries = Object.entries(vouchers);

  if (entries.length === 0) {
    voucherList.innerHTML = `
      <div class="sm:col-span-2 bg-white border border-gray-200 rounded-2xl py-10 px-4 text-center text-sm text-gray-500">
        Belum ada kode voucher.
      </div>
    `;
    return;
  }

  voucherList.innerHTML = entries.map(([kode, v]) => {
    const aktif = v.aktif !== false;
    const nilaiLabel = v.tipe === 'persen' ? `Diskon ${v.nilai}%` : `Potongan ${formatRupiah(v.nilai)}`;
    const durasiLabel = v.syaratDurasi === 'semua' ? 'Semua Durasi' : `Khusus per ${v.syaratDurasi}`;

    return `
      <div class="bg-white border border-gray-200 rounded-2xl p-4 shadow-2xs flex flex-col justify-between space-y-3">
        <div>
          <div class="flex items-center justify-between gap-2">
            <code class="font-outfit font-bold text-base text-emerald-700 tracking-wider">${escapeHtml(kode)}</code>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${aktif ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-100 border-gray-200 text-gray-600'}">
              ${aktif ? 'Aktif' : 'Nonaktif'}
            </span>
          </div>
          <p class="mt-2 text-xs font-semibold text-gray-800">${escapeHtml(nilaiLabel)} &bull; <span class="text-gray-500 font-medium">${escapeHtml(durasiLabel)}</span></p>
          <p class="mt-1 text-xs text-gray-500">${escapeHtml(v.keterangan || '-')}</p>
        </div>

        <div class="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
          <button type="button" data-kode="${escapeHtml(kode)}" class="btn-toggle-voucher px-2.5 py-1 bg-amber-50/50 border border-amber-200 text-amber-700 text-xs font-semibold rounded-lg cursor-pointer">
            ${aktif ? 'Nonaktifkan' : 'Aktifkan'}
          </button>
          <button type="button" data-kode="${escapeHtml(kode)}" class="btn-hapus-voucher px-2.5 py-1 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-lg cursor-pointer">
            Hapus
          </button>
        </div>
      </div>
    `;
  }).join('');
}

voucherForm.addEventListener('submit', (e) => {
  e.preventDefault();
  voucherError.classList.add('hidden');

  const kode = document.getElementById('voucher-kode').value.trim().toUpperCase().replace(/\s+/g, '');
  const tipe = document.getElementById('voucher-tipe').value;
  const nilai = Math.round(Number(document.getElementById('voucher-nilai').value));
  const syaratDurasi = document.getElementById('voucher-durasi').value;
  const keterangan = document.getElementById('voucher-keterangan').value.trim();

  if (!kode || nilai <= 0 || (tipe === 'persen' && nilai > 100)) {
    voucherError.textContent = 'Pastikan kode valid dan nilai potongan benar (persen maks. 100%).';
    voucherError.classList.remove('hidden');
    return;
  }

  const vouchers = getVouchers();
  vouchers[kode] = { tipe, nilai, syaratDurasi, keterangan, aktif: true };
  saveVouchers(vouchers);
  voucherForm.reset();
  refreshSemua();
  showToast(`Voucher ${kode} berhasil disimpan.`);
});

voucherList.addEventListener('click', (e) => {
  const btnToggle = e.target.closest('.btn-toggle-voucher');
  if (btnToggle) {
    const kode = btnToggle.dataset.kode;
    const vouchers = getVouchers();
    if (!vouchers[kode]) return;
    vouchers[kode].aktif = vouchers[kode].aktif === false;
    saveVouchers(vouchers);
    refreshSemua();
    showToast(`Status voucher ${kode} diperbarui.`, 'info');
    return;
  }

  const btnHapus = e.target.closest('.btn-hapus-voucher');
  if (btnHapus) {
    const kode = btnHapus.dataset.kode;
    if (!confirm(`Hapus voucher ${kode}?`)) return;
    const vouchers = getVouchers();
    delete vouchers[kode];
    saveVouchers(vouchers);
    refreshSemua();
    showToast(`Voucher ${kode} dihapus.`, 'info');
  }
});

// ========================
// 8. Panel Pesan Masuk & Sinkronisasi JSON
// ========================
const pesanList = document.getElementById('pesan-list');

function renderPesan() {
  const list = getPesan();
  if (list.length === 0) {
    pesanList.innerHTML = `
      <div class="bg-white border border-gray-200 rounded-2xl py-12 px-4 text-center">
        <p class="font-outfit font-bold text-base text-gray-800">Belum ada pesan masuk</p>
        <p class="text-xs text-gray-500 mt-1">Pesan dari form kontak "Kirim Pesan / Pertanyaan" di halaman utama akan tampil di sini.</p>
      </div>
    `;
    return;
  }

  pesanList.innerHTML = list.map((m) => {
    const unread = m.status === 'Belum Dibaca';
    const waNomor = parseNomorWa(m.wa);
    const waBalas = waNomor
      ? `https://wa.me/${waNomor}?text=${encodeURIComponent(`Halo ${m.nama}, menanggapi pesan Anda di KosKita: "${m.pesan}". `)}`
      : null;

    return `
      <article class="bg-white border ${unread ? 'border-emerald-500' : 'border-gray-200'} rounded-2xl p-4 shadow-2xs space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="font-outfit font-bold text-sm text-gray-900">${escapeHtml(m.nama)}</span>
            <span class="text-xs text-gray-500 ml-1.5">&bull; ${escapeHtml(m.wa)}</span>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${unread ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-100 border-gray-200 text-gray-600'}">
            ${escapeHtml(m.status)}
          </span>
        </div>
        <p class="text-xs sm:text-sm text-gray-700 leading-relaxed">${escapeHtml(m.pesan)}</p>
        <div class="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="text-gray-400">${escapeHtml(m.tanggal)}</span>
          <div class="flex flex-wrap items-center gap-2">
            ${waBalas ? `<a href="${waBalas}" target="_blank" rel="noopener noreferrer" data-id="${escapeHtml(m.id)}" class="btn-balas-wa px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg">Balas WA</a>` : ''}
            <button type="button" data-id="${escapeHtml(m.id)}" class="btn-toggle-pesan px-2.5 py-1 bg-gray-100 hover:bg-gray-100 border border-gray-200 text-gray-700 font-semibold rounded-lg cursor-pointer">${unread ? 'Tandai Dibalas' : 'Tandai Belum'}</button>
            <button type="button" data-id="${escapeHtml(m.id)}" class="btn-hapus-pesan px-2 py-1 text-red-600 hover:bg-red-50 font-semibold rounded-lg cursor-pointer">Hapus</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

pesanList.addEventListener('click', (e) => {
  const btnBalas = e.target.closest('.btn-balas-wa');
  if (btnBalas) {
    const list = getPesan();
    const target = list.find((m) => m.id === btnBalas.dataset.id);
    if (target) {
      target.status = 'Sudah Dibalas';
      savePesan(list);
      refreshSemua();
    }
    return;
  }

  const btnToggle = e.target.closest('.btn-toggle-pesan');
  if (btnToggle) {
    const list = getPesan();
    const target = list.find((m) => m.id === btnToggle.dataset.id);
    if (target) {
      target.status = target.status === 'Belum Dibaca' ? 'Sudah Dibalas' : 'Belum Dibaca';
      savePesan(list);
      refreshSemua();
    }
    return;
  }

  const btnHapus = e.target.closest('.btn-hapus-pesan');
  if (btnHapus) {
    savePesan(getPesan().filter((m) => m.id !== btnHapus.dataset.id));
    refreshSemua();
    showToast('Pesan dihapus.', 'info');
  }
});

// Export data-kos.json bersih
function exportDataKosJson() {
  const cleanData = getAllAdminKos()
    .filter((k) => k._aktif)
    .map(({ _sumber, _aktif, aktif, ...rest }) => rest);
  downloadJsonFile('data-kos.json', cleanData);
  showToast('data-kos.json terbaru berhasil diunduh.');
}

document.getElementById('btn-export-json-top').addEventListener('click', exportDataKosJson);
document.getElementById('btn-export-json').addEventListener('click', exportDataKosJson);

document.getElementById('btn-export-backup').addEventListener('click', () => {
  downloadJsonFile('koskita-backup-admin.json', {
    exportedAt: new Date().toISOString(),
    pengajuan: getPengajuan(),
    customKos: getCustomKos(),
    overrides: getOverrides(),
    vouchers: getVouchers(),
    pesan: getPesan()
  });
  showToast('Backup semua data admin berhasil diunduh.');
});

document.getElementById('btn-reset-demo').addEventListener('click', () => {
  if (!confirm('Reset semua pengajuan, edit katalog, voucher kustom, dan pesan lokal?')) return;
  localStorage.removeItem(PENGAJUAN_KEY);
  localStorage.removeItem(CUSTOM_KOS_KEY);
  localStorage.removeItem(OVERRIDES_KEY);
  localStorage.removeItem(VOUCHERS_KEY);
  localStorage.removeItem(PESAN_KEY);
  refreshSemua();
  showToast('Data lokal berhasil dikembalikan ke awal.', 'info');
});

// Tutup modal dengan tombol Esc
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!approveModal.classList.contains('hidden')) tutupApproveModal();
    if (!rejectModal.classList.contains('hidden')) tutupRejectModal();
    if (!kosAdminModal.classList.contains('hidden')) tutupKosAdminModal();
  }
});

function refreshSemua() {
  renderStats();
  renderPengajuan();
  renderKatalog();
  renderVouchers();
  renderPesan();
}

// Inisialisasi awal
if (sessionStorage.getItem(SESSION_KEY) === 'active') {
  tampilkanDashboard();
} else {
  tampilkanLogin();
}