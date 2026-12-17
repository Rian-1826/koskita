// ========================
// 1. Menu Mobile (Sidebar Drawer)
// ========================
const menuBtn = document.getElementById('menu-btn');             // Tombol garis tiga (hamburger) di HP
const closeMenuBtn = document.getElementById('close-menu-btn'); // Tombol silang (X) di dalam menu HP
const mobileMenu = document.getElementById('mobile-menu');       // Kotak panel menu HP yang meluncur dari kiri
const menuOverlay = document.getElementById('menu-overlay');     // Layar hitam transparan di belakang menu HP
const mobileLinks = document.querySelectorAll('.mobile-link');   // Semua link menu di dalam drawer HP

// Fungsi untuk memunculkan menu HP
function openMenu() {
  mobileMenu.classList.remove('-translate-x-full'); // Geser panel menu masuk ke layar (posisi 0)
  menuOverlay.classList.remove('hidden');           // Tampilkan layar gelap transparan
}

// Fungsi untuk menyembunyikan menu HP
function closeMenu() {
  mobileMenu.classList.add('-translate-x-full');    // Geser kembali panel menu sembunyi ke luar kiri layar
  menuOverlay.classList.add('hidden');              // Sembunyikan layar gelap transparan
}

menuBtn.addEventListener('click', openMenu);        // Klik tombol hamburger -> buka menu
closeMenuBtn.addEventListener('click', closeMenu);  // Klik tombol X -> tutup menu
menuOverlay.addEventListener('click', closeMenu);   // Klik area gelap di luar menu -> tutup menu

// Setiap link di menu HP diklik -> otomatis tutup menu agar tidak menutupi layar
mobileLinks.forEach((link) => {
  link.addEventListener('click', closeMenu);
});

// ========================
// 2. Slider Gambar di Section Beranda
// ========================
const heroSlider = document.getElementById('hero-slider');         // Wadah panjang berisi 3 gambar berjejer
const prevSlideBtn = document.getElementById('prev-slide');        // Tombol panah kiri
const nextSlideBtn = document.getElementById('next-slide');        // Tombol panah kanan
const sliderDots = document.querySelectorAll('#slider-dots span'); // 3 titik indikator di pojok kanan bawah foto

let currentSlide = 0;                   // Menyimpan urutan foto yang tampil (dimulai dari 0 = foto pertama)
const totalSlides = sliderDots.length;  // Menghitung jumlah total foto (3 foto)

// Fungsi untuk menggeser foto dan memperbarui warna titik indikator
function updateSlider() {
  // Geser wadah foto ke kiri sejauh (urutan foto x 100%)
  heroSlider.style.transform = `translateX(-${currentSlide * 100}%)`;

  // Cek satu per satu ke-3 titik indikator
  sliderDots.forEach((dot, index) => {
    if (index === currentSlide) {
      // Titik yang sesuai dengan foto aktif -> dibuat lebih besar & putih terang
      dot.classList.remove('w-2', 'h-2', 'bg-white/50');
      dot.classList.add('w-2.5', 'h-2.5', 'bg-white');
    } else {
      // Titik lainnya -> dibuat kecil & putih agak transparan
      dot.classList.remove('w-2.5', 'h-2.5', 'bg-white');
      dot.classList.add('w-2', 'h-2', 'bg-white/50');
    }
  });
}

// Fungsi untuk mengulang hitungan waktu geser otomatis (saat tombol panah diklik manual)
function resetAutoSlide() {
  clearInterval(autoSlide); // Hentikan timer yang sedang berjalan
  autoSlide = setInterval(() => {
    currentSlide = (currentSlide + 1) % totalSlides;
    updateSlider();
  }, 4000); // Mulai ulang timer baru setiap 4 detik (4000 ms)
}

// Klik tombol kanan -> maju 1 foto lalu reset timer otomatis
nextSlideBtn.addEventListener('click', () => {
  currentSlide = (currentSlide + 1) % totalSlides;
  updateSlider();
  resetAutoSlide();
});

// Klik tombol kiri -> mundur 1 foto lalu reset timer otomatis
prevSlideBtn.addEventListener('click', () => {
  currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
  updateSlider();
  resetAutoSlide();
});

// Jalankan geser foto otomatis setiap 4 detik saat halaman dibuka
let autoSlide = setInterval(() => {
  currentSlide = (currentSlide + 1) % totalSlides;
  updateSlider();
}, 4000);

// ========================
// 3. Bagian ini agar menyala nav-nya saat berada di section
// ========================
const sections = document.querySelectorAll('main section[id]');           // Ambil semua <section> ber-id di dalam <main>
const navLinks = document.querySelectorAll('header nav ul a[href^="#"]'); // Ambil semua link menu di dalam <ul> navbar

function updateActiveNav() {
  let currentSection = 'beranda'; // Nilai bawaan saat layar masih di paling atas

  // Cek posisi setiap section dari atas ke bawah
  sections.forEach((section) => {
    const sectionTop = section.offsetTop - 120; // Jarak batas atas section dikurangi tinggi navbar (120px)
    if (window.scrollY >= sectionTop) {         // Jika posisi scroll sudah melewati batas atas section ini:
      currentSection = section.getAttribute('id'); // Simpan nama id section tersebut sebagai yang sedang aktif
    }
  });

  // Atur warna setiap link menu di navbar (desktop & HP)
  navLinks.forEach((link) => {
    const href = link.getAttribute('href');                  // Ambil tujuan link (misal: '#beranda')
    const isMobile = link.classList.contains('mobile-link'); // Cek apakah ini link dari drawer HP (true/false)

    // Khusus link Promo Kos: normal hijau, saat aktif berubah merah (persis seperti di-hover)
    if (href === '#promo') {
      const badge = link.querySelector('span'); // Ambil kotak kecil "Diskon" di dalam link Promo Kos

      // 1. Kembalikan dulu ke warna normal (hijau)
      link.classList.remove('text-red-600');
      link.classList.add('text-emerald-600');
      if (badge) {
        badge.classList.remove('bg-red-600');
        badge.classList.add('bg-emerald-600');
      }

      // 2. Jika layar sedang berada di section #promo, ubah teks & badge menjadi merah
      if (currentSection === 'promo') {
        link.classList.remove('text-emerald-600');
        link.classList.add('text-red-600');
        if (badge) {
          badge.classList.remove('bg-emerald-600');
          badge.classList.add('bg-red-600');
        }
      }
      return; // Hentikan proses untuk link #promo agar tidak tertimpa aturan abu-abu di bawah
    }

    // 1. Kembalikan link menu biasa ke warna awal (abu-abu & ketebalan normal)
    link.classList.remove('text-emerald-600', 'font-bold', 'bg-emerald-50');
    link.classList.add(isMobile ? 'text-gray-700' : 'text-gray-600', 'font-medium');

    // 2. Nyalakan warna hijau tebal pada link yang cocok dengan section yang sedang dilihat
    if (href === `#${currentSection}`) {
      link.classList.remove('text-gray-600', 'text-gray-700', 'font-medium');
      link.classList.add('text-emerald-600', 'font-bold');

      // Khusus menu di drawer HP, tambahkan latar kotak hijau sangat muda agar makin jelas
      if (isMobile) {
        link.classList.add('bg-emerald-50');
      }
    }
  });
}

window.addEventListener('scroll', updateActiveNav); // Jalankan pengecekan setiap kali halaman di-scroll
updateActiveNav();                                  // Jalankan langsung 1x saat halaman pertama kali dibuka

// ========================
// 4. Muat Data JSON & Render Kartu Kos (Sinkron dengan Admin)
// ========================
const kosGrid = document.getElementById('kos-grid');               // Wadah grid tempat kartu kos ditampilkan
const kosCount = document.getElementById('kos-count');             // Angka jumlah kos yang tampil
const emptyState = document.getElementById('empty-state');         // Kotak pesan saat hasil kosong
const loadingState = document.getElementById('loading-state');     // Kotak animasi loading saat memuat JSON
const errorState = document.getElementById('error-state');         // Kotak pesan saat gagal memuat JSON
const retryFetchBtn = document.getElementById('retry-fetch-btn');  // Tombol muat ulang data JSON

// Kunci penyimpanan localStorage (selaras dengan admin.js)
const FAVORIT_STORAGE_KEY = 'koskita_favorit';
const PENGAJUAN_STORAGE_KEY = 'koskita_pengajuan';
const CUSTOM_KOS_STORAGE_KEY = 'koskita_custom_kos';
const OVERRIDES_STORAGE_KEY = 'koskita_kos_overrides';
const VOUCHERS_STORAGE_KEY = 'koskita_vouchers';
const PESAN_STORAGE_KEY = 'koskita_pesan';

let allKosData = []; // Variabel penampung gabungan data JSON + perubahan admin

// Ambil daftar ID kos favorit dari localStorage
function getFavoritKos() {
  try {
    return JSON.parse(localStorage.getItem(FAVORIT_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

// Fungsi bantu untuk mengubah angka (misal: 830000) menjadi format "Rp 830.000"
function formatRupiah(angka) {
  return 'Rp ' + Number(angka || 0).toLocaleString('id-ID');
}

// Fungsi bantu untuk mengamankan teks sebelum dirender ke HTML
function escapeHtml(teks) {
  return String(teks ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Fungsi bantu untuk mengambil harga sesuai durasi & menghitung potongan diskonPersen
function getInfoHarga(kos, durasiPilihan = 'semua') {
  // Jika filter durasi masih 'semua', tampilkan tarif 'bulan' sebagai bawaan
  let durasi = durasiPilihan !== 'semua' ? durasiPilihan : 'bulan';

  // Cadangan jika kos tertentu tidak menyediakan tarif pada durasi tersebut
  if (!kos.harga || kos.harga[durasi] == null) {
    const tersedia = Object.keys(kos.harga || {}).find((key) => kos.harga[key] != null);
    durasi = tersedia || 'bulan';
  }

  const hargaNormal = kos.harga?.[durasi] || 0;
  const diskon = Number(kos.diskonPersen) || 0;
  const hargaAkhir = diskon > 0 ? Math.round(hargaNormal * (1 - diskon / 100)) : hargaNormal;

  return { durasi, hargaNormal, hargaAkhir, diskon };
}

// Fungsi untuk mencetak array data kos menjadi kartu HTML ke dalam #kos-grid
function renderKos(dataKos, durasiPilihan = 'semua') {
  // 1. Perbarui angka jumlah pilihan kos
  kosCount.textContent = dataKos.length;

  // 2. Jika data kosong, sembunyikan grid dan munculkan kotak #empty-state
  if (dataKos.length === 0) {
    kosGrid.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  // 3. Jika data ada, sembunyikan #empty-state lalu cetak tiap item menjadi kartu
  emptyState.classList.add('hidden');
  const daftarFavorit = getFavoritKos();

  kosGrid.innerHTML = dataKos
    .map((kos) => {
      const { durasi, hargaNormal, hargaAkhir, diskon } = getInfoHarga(kos, durasiPilihan);
      const isFavorit = daftarFavorit.includes(Number(kos.id));

      // Badge diskon di pojok kiri bawah foto (muncul jika diskonPersen > 0)
      const badgeDiskon =
        diskon > 0
          ? `<span class="absolute bottom-3 left-3 px-2.5 py-1 bg-red-600 text-white text-xs font-semibold rounded-lg shadow-sm">Diskon ${diskon}%</span>`
          : '';

      // Harga normal dicoret di atas harga setelah diskon
      const hargaCoret =
        diskon > 0
          ? `<span class="block text-xs text-gray-400 line-through">${formatRupiah(hargaNormal)}</span>`
          : '';

      // Tampilkan maksimal 3 fasilitas + sisa jumlah fasilitas lainnya
      const fasilitas = kos.fasilitas || [];
      const listFasilitas = fasilitas
        .slice(0, 3)
        .map(
          (item) =>
            `<span class="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-md">${escapeHtml(item)}</span>`
        )
        .join('');
      const sisaFasilitas =
        fasilitas.length > 3
          ? `<span class="px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-md">+${fasilitas.length - 3}</span>`
          : '';

      return `
        <article class="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-emerald-200 transition-all duration-300 flex flex-col">
          <!-- Foto Kos, Badge & Tombol Favorit -->
          <div class="relative h-48 bg-gray-100 overflow-hidden">
            <img src="${escapeHtml(kos.gambar || '')}" alt="${escapeHtml(kos.nama)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
            <span class="absolute top-3 left-3 px-2.5 py-1 bg-white/95 text-gray-800 text-xs font-semibold rounded-lg shadow-xs">
              ${escapeHtml(kos.tipe)}
            </span>

            <!-- Tombol Hati Simpan Favorit -->
            <button type="button" data-id="${escapeHtml(kos.id)}" aria-label="Simpan ke Favorit" class="favorit-card-btn absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow-sm flex items-center justify-center transition-transform active:scale-90 cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" fill="${isFavorit ? 'currentColor' : 'none'}" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="size-4.5 ${isFavorit ? 'text-red-500' : 'text-gray-600 hover:text-red-500'} transition-colors">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
            </button>

            ${badgeDiskon}
          </div>

          <!-- Detail Kos -->
          <div class="p-5 flex-1 flex flex-col justify-between">
            <div>
              <!-- Nama Kampus & Rating -->
              <div class="flex items-center justify-between gap-2">
                <p class="text-xs font-semibold text-emerald-600 line-clamp-1">${escapeHtml(kos.kampus)}</p>
                ${
                  kos.rating
                    ? `<span class="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 shrink-0">&#9733; ${escapeHtml(kos.rating)}</span>`
                    : ''
                }
              </div>

              <!-- Nama Kos -->
              <h3 class="mt-1 font-outfit font-bold text-lg text-gray-900 group-hover:text-emerald-600 transition-colors line-clamp-1">
                ${escapeHtml(kos.nama)}
              </h3>

              <!-- Alamat & Sisa Kamar -->
              <p class="mt-0.5 text-xs text-gray-500 line-clamp-1">${escapeHtml(kos.alamat)}</p>
              ${
                kos.sisaKamar != null
                  ? `<p class="mt-1.5 text-xs font-medium text-gray-600">Tersedia <span class="font-semibold text-emerald-700">${escapeHtml(kos.sisaKamar)} kamar</span></p>`
                  : ''
              }

              <!-- Fasilitas -->
              <div class="mt-3 flex flex-wrap gap-1.5">
                ${listFasilitas}
                ${sisaFasilitas}
              </div>
            </div>

            <!-- Harga & Tombol Pesan -->
            <div class="mt-5 pt-4 border-t border-gray-100 flex items-end justify-between gap-2">
              <div>
                ${hargaCoret}
                <div class="flex items-baseline gap-1">
                  <span class="font-outfit font-bold text-lg text-emerald-600">${formatRupiah(hargaAkhir)}</span>
                  <span class="text-xs text-gray-500">/ ${durasi}</span>
                </div>
              </div>

              <button type="button" data-id="${escapeHtml(kos.id)}" class="pesan-btn px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer shrink-0">
                Pesan Kos
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

// Fungsi utama untuk memuat file JSON saat halaman pertama kali dibuka
async function loadKosData() {
  loadingState.classList.remove('hidden');
  errorState.classList.add('hidden');
  emptyState.classList.add('hidden');
  kosGrid.innerHTML = '';

  try {
    const response = await fetch('./data-kos.json');

    if (!response.ok) {
      throw new Error(`Gagal memuat data (Status: ${response.status})`);
    }

    const dataJson = await response.json();
    let overrides = {};
    let customKos = [];

    try {
      overrides = JSON.parse(localStorage.getItem(OVERRIDES_STORAGE_KEY) || '{}') || {};
    } catch {
      overrides = {};
    }

    try {
      customKos = JSON.parse(localStorage.getItem(CUSTOM_KOS_STORAGE_KEY) || '[]') || [];
    } catch {
      customKos = [];
    }

    // Gabungkan perubahan edit/hapus dari admin ke data dasar JSON
    const jsonMerged = dataJson
      .filter((kos) => !(overrides[String(kos.id)] && overrides[String(kos.id)].deleted))
      .map((kos) => {
        const ov = overrides[String(kos.id)];
        return ov
          ? { ...kos, ...ov, harga: { ...(kos.harga || {}), ...(ov.harga || {}) } }
          : kos;
      });

    // Gabungkan kos baru yang disetujui/ditambah admin dan sembunyikan yang nonaktif
    allKosData = [...customKos, ...jsonMerged].filter((kos) => kos.aktif !== false);

    loadingState.classList.add('hidden');
    renderKos(allKosData);              // Tampilkan semua kos aktif ke layar
    renderFavoritDrawer();              // Perbarui isi & angka ikon hati favorit di navbar
  } catch (error) {
    console.error('Error memuat JSON:', error);
    loadingState.classList.add('hidden');
    errorState.classList.remove('hidden');
    kosCount.textContent = '0';
  }
}

retryFetchBtn.addEventListener('click', loadKosData);
loadKosData(); // Jalankan proses muat data JSON

// ========================
// 5. Filter Pencarian, Pengurutan & Reset Katalog
// ========================
const searchInput = document.getElementById('search-input');     // Input pencarian kata kunci
const campusSelect = document.getElementById('campus');          // Dropdown pilih kampus
const typeButtons = document.querySelectorAll('.type-btn');      // Tombol filter tipe (Semua, Putra, Putri, Campur)
const durasiSelect = document.getElementById('durasi-filter');   // Dropdown pilih durasi sewa
const sortSelect = document.getElementById('sort-filter');       // Dropdown urutkan harga / rating
const promoToggle = document.getElementById('promo-filter');     // Tombol sakelar Promo Diskon
const resetFilterBtn = document.getElementById('reset-filter');  // Tombol Reset Filter

let selectedType = 'semua'; // Menyimpan tipe kos yang sedang dipilih
let onlyPromo = false;      // Menyimpan status sakelar promo (true/false)

// Fungsi utama untuk menyaring dan mengurutkan data kos berdasarkan filter aktif
function applyFilters() {
  const kataKunci = searchInput.value.trim().toLowerCase();
  const selectedCampus = campusSelect.value;
  const selectedDurasi = durasiSelect.value;
  const selectedSort = sortSelect.value;

  const hasilFilter = allKosData.filter((kos) => {
    // 1. Cek kecocokan kata kunci (nama kos, kampus, kota, alamat, atau fasilitas)
    const cocokKataKunci =
      kataKunci === '' ||
      (kos.nama || '').toLowerCase().includes(kataKunci) ||
      (kos.kampus || '').toLowerCase().includes(kataKunci) ||
      (kos.kota && kos.kota.toLowerCase().includes(kataKunci)) ||
      (kos.alamat || '').toLowerCase().includes(kataKunci) ||
      (kos.fasilitas || []).some((f) => f.toLowerCase().includes(kataKunci));

    // 2. Cek kecocokan kampus ('all', 'bhamada', 'harkat')
    const namaKampus = (kos.kampus || '').toLowerCase();
    const cocokKampus =
      selectedCampus === 'all' ||
      (selectedCampus === 'bhamada' && namaKampus.includes('bhamada')) ||
      (selectedCampus === 'harkat' && namaKampus.includes('harkat'));

    // 3. Cek kecocokan tipe kos ('semua', 'putra', 'putri', 'campur')
    const cocokTipe =
      selectedType === 'semua' || (kos.tipe || '').toLowerCase() === selectedType;

    // 4. Cek ketersediaan durasi sewa ('semua', 'jam', 'bulan', 'tahun')
    const cocokDurasi =
      selectedDurasi === 'semua' ||
      (kos.harga && kos.harga[selectedDurasi] != null);

    // 5. Cek filter promo diskon (diskonPersen lebih dari 0)
    const cocokPromo = !onlyPromo || Number(kos.diskonPersen) > 0;

    return cocokKataKunci && cocokKampus && cocokTipe && cocokDurasi && cocokPromo;
  });

  // 6. Urutkan hasil sesuai pilihan dropdown #sort-filter
  if (selectedSort === 'harga-asc') {
    hasilFilter.sort(
      (a, b) => getInfoHarga(a, selectedDurasi).hargaAkhir - getInfoHarga(b, selectedDurasi).hargaAkhir
    );
  } else if (selectedSort === 'harga-desc') {
    hasilFilter.sort(
      (a, b) => getInfoHarga(b, selectedDurasi).hargaAkhir - getInfoHarga(a, selectedDurasi).hargaAkhir
    );
  } else if (selectedSort === 'rating-desc') {
    hasilFilter.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  }

  // Tampilkan tombol "Reset Filter" hanya saat ada minimal 1 filter atau urutan yang aktif
  const adaFilterAktif =
    kataKunci !== '' ||
    selectedCampus !== 'all' ||
    selectedType !== 'semua' ||
    selectedDurasi !== 'semua' ||
    selectedSort !== 'default' ||
    onlyPromo;

  resetFilterBtn.classList.toggle('hidden', !adaFilterAktif);

  // Render ulang kartu sesuai hasil filter dan durasi yang dipilih
  renderKos(hasilFilter, selectedDurasi);
}

// Event 1: Ketik di kotak pencarian
searchInput.addEventListener('input', applyFilters);

// Event 2: Ganti pilihan kampus
campusSelect.addEventListener('change', applyFilters);

// Event 3: Klik salah satu tombol tipe kos
typeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedType = btn.dataset.type;

    // Atur tampilan tombol aktif vs tidak aktif
    typeButtons.forEach((item) => {
      if (item === btn) {
        item.classList.remove('text-gray-600', 'font-medium');
        item.classList.add('bg-emerald-600', 'text-white', 'font-semibold', 'shadow-sm');
      } else {
        item.classList.remove('bg-emerald-600', 'text-white', 'font-semibold', 'shadow-sm');
        item.classList.add('text-gray-600', 'font-medium');
      }
    });

    applyFilters();
  });
});

// Event 4: Ganti durasi sewa (otomatis memperbarui nominal harga di tiap kartu)
durasiSelect.addEventListener('change', applyFilters);

// Event 5: Ganti urutan hasil (harga termurah / termahal / rating tertinggi)
sortSelect.addEventListener('change', applyFilters);

// Event 6: Klik sakelar Promo Diskon (animasi otomatis lewat atribut aria-pressed)
promoToggle.addEventListener('click', () => {
  onlyPromo = !onlyPromo;
  promoToggle.setAttribute('aria-pressed', String(onlyPromo));
  applyFilters();
});

// Event 7: Klik tombol Reset Filter (tidak menghapus data favorit di localStorage)
resetFilterBtn.addEventListener('click', () => {
  searchInput.value = '';
  campusSelect.value = 'all';
  durasiSelect.value = 'semua';
  sortSelect.value = 'default';
  selectedType = 'semua';
  onlyPromo = false;
  promoToggle.setAttribute('aria-pressed', 'false');

  typeButtons.forEach((btn) => {
    if (btn.dataset.type === 'semua') {
      btn.classList.remove('text-gray-600', 'font-medium');
      btn.classList.add('bg-emerald-600', 'text-white', 'font-semibold', 'shadow-sm');
    } else {
      btn.classList.remove('bg-emerald-600', 'text-white', 'font-semibold', 'shadow-sm');
      btn.classList.add('text-gray-600', 'font-medium');
    }
  });

  applyFilters();
});

// ========================
// 6. Salin Kode Redeem (Section 3)
// ========================
const copyCodeButtons = document.querySelectorAll('.copy-code-btn');

// Fungsi salin yang mendukung HTTPS maupun akses HTTP lokal lewat IP di HP
async function salinTeks(teks) {
  // 1. Pakai Clipboard API jika dibuka di HTTPS atau localhost
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(teks);
    return;
  }

  // 2. Cadangan untuk HP saat dibuka lewat IP Wi-Fi (HTTP)
  const textarea = document.createElement('textarea');
  textarea.value = teks;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);

  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, 99999); // Wajib agar terbaca di browser HP

  const berhasil = document.execCommand('copy');
  document.body.removeChild(textarea);

  if (!berhasil) {
    throw new Error('Gagal menyalin teks');
  }
}

copyCodeButtons.forEach((btn) => {
  btn.addEventListener('click', async () => {
    const kode = btn.dataset.code; // Ambil nama kode dari atribut data-code

    try {
      await salinTeks(kode);
      const teksAsli = btn.textContent;
      btn.textContent = 'Tersalin!';

      setTimeout(() => {
        btn.textContent = teksAsli;
      }, 2000);
    } catch (err) {
      alert(`Salin kode secara manual: ${kode}`);
    }
  });
});

// ========================
// 7. Modal Detail Kos, Validasi Voucher (Sinkron Admin) & Pemesanan WhatsApp
// ========================
const kosModal = document.getElementById('kos-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const modalMapsLink = document.getElementById('modal-maps-link');
const modalMapWrap = document.getElementById('modal-map-wrap');
const modalMapFrame = document.getElementById('modal-map-frame');
const modalDurasiSelect = document.getElementById('modal-durasi');
const modalJumlahSelect = document.getElementById('modal-jumlah');
const bookingNameInput = document.getElementById('booking-name');
const redeemInput = document.getElementById('redeem-input');
const applyRedeemBtn = document.getElementById('apply-redeem-btn');
const redeemMsg = document.getElementById('redeem-msg');
const btnPesanWa = document.getElementById('btn-pesan-wa');

let kosTerpilih = null;    // Menyimpan objek data kos yang sedang dibuka di modal
let kodeVoucherAktif = ''; // Menyimpan kode voucher valid yang sedang dipakai

// Voucher bawaan jika admin belum pernah menyimpan perubahan ke localStorage
const DEFAULT_VOUCHER = {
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

function getDaftarVoucher() {
  try {
    const saved = JSON.parse(localStorage.getItem(VOUCHERS_STORAGE_KEY));
    return saved && typeof saved === 'object' ? saved : DEFAULT_VOUCHER;
  } catch {
    return DEFAULT_VOUCHER;
  }
}

// Fungsi untuk mengisi pilihan lama sewa sesuai tipe durasi (1-20 jam, 1-11 bulan, 1-2 tahun)
function isiOpsiJumlahDurasi(durasi) {
  const batasMaksimal = {
    jam: 20,
    bulan: 11,
    tahun: 2
  };

  const max = batasMaksimal[durasi] || 1;
  const labelSatuan = durasi.charAt(0).toUpperCase() + durasi.slice(1);
  let opsiHTML = '';

  for (let i = 1; i <= max; i++) {
    opsiHTML += `<option value="${i}">${i} ${labelSatuan}</option>`;
  }

  modalJumlahSelect.innerHTML = opsiHTML;
}

// Fungsi untuk menghitung ulang harga di dalam modal (saat durasi, lama sewa, atau voucher berubah)
function hitungRincianModal() {
  if (!kosTerpilih) return;

  const durasi = modalDurasiSelect.value;
  const jumlah = Number(modalJumlahSelect.value) || 1;
  const hargaSatuan = kosTerpilih.harga?.[durasi] || 0;
  const hargaNormal = hargaSatuan * jumlah;
  const diskonPersen = Number(kosTerpilih.diskonPersen) || 0;

  // 1. Hitung potongan diskon bawaan kos (jika ada)
  const nominalDiskonKos = diskonPersen > 0 ? Math.round(hargaNormal * (diskonPersen / 100)) : 0;
  const hargaSetelahDiskonKos = hargaNormal - nominalDiskonKos;

  // 2. Cek apakah kode voucher aktif masih tersedia, aktif, & memenuhi syarat durasi
  let nominalVoucher = 0;
  const daftarVoucherAktif = getDaftarVoucher();
  if (kodeVoucherAktif && daftarVoucherAktif[kodeVoucherAktif]) {
    const voucher = daftarVoucherAktif[kodeVoucherAktif];

    if (voucher.aktif === false) {
      kodeVoucherAktif = '';
      redeemMsg.textContent = `Kode ${redeemInput.value.trim().toUpperCase()} sedang tidak aktif.`;
      redeemMsg.className = 'text-xs mt-1.5 font-medium text-red-600';
      redeemMsg.classList.remove('hidden');
    } else if (voucher.syaratDurasi !== 'semua' && voucher.syaratDurasi !== durasi) {
      // Batalkan voucher jika pengguna mengganti durasi ke yang tidak sesuai syarat
      kodeVoucherAktif = '';
      redeemMsg.textContent = `Kode ${redeemInput.value.trim().toUpperCase()} hanya berlaku untuk durasi ${voucher.syaratDurasi}.`;
      redeemMsg.className = 'text-xs mt-1.5 font-medium text-red-600';
      redeemMsg.classList.remove('hidden');
    } else {
      nominalVoucher =
        voucher.tipe === 'persen'
          ? Math.round(hargaSetelahDiskonKos * (voucher.nilai / 100))
          : voucher.nilai;
    }
  } else if (kodeVoucherAktif) {
    kodeVoucherAktif = '';
  }

  const totalAkhir = Math.max(0, hargaSetelahDiskonKos - nominalVoucher);

  // 3. Tampilkan angka ke elemen ringkasan biaya
  document.getElementById('modal-harga-normal').textContent = `${formatRupiah(hargaNormal)} (${jumlah} ${durasi})`;

  const diskonKosRow = document.getElementById('modal-diskon-kos-row');
  if (nominalDiskonKos > 0) {
    document.getElementById('modal-diskon-kos-label').textContent = `Diskon Kos (${diskonPersen}%)`;
    document.getElementById('modal-diskon-kos').textContent = `- ${formatRupiah(nominalDiskonKos)}`;
    diskonKosRow.classList.remove('hidden');
    diskonKosRow.classList.add('flex');
  } else {
    diskonKosRow.classList.add('hidden');
    diskonKosRow.classList.remove('flex');
  }

  const voucherRow = document.getElementById('modal-voucher-row');
  if (nominalVoucher > 0) {
    document.getElementById('modal-voucher-label').textContent = `Voucher (${kodeVoucherAktif})`;
    document.getElementById('modal-voucher-potongan').textContent = `- ${formatRupiah(nominalVoucher)}`;
    voucherRow.classList.remove('hidden');
    voucherRow.classList.add('flex');
  } else {
    voucherRow.classList.add('hidden');
    voucherRow.classList.remove('flex');
  }

  document.getElementById('modal-total-harga').textContent = formatRupiah(totalAkhir);
}

// Fungsi bantu ubah nilai koordinat menjadi angka valid (mendukung koma maupun titik)
function parseKoordinat(val) {
  if (val == null || String(val).trim() === '') return null;
  const num = Number(String(val).trim().replace(',', '.'));
  return Number.isFinite(num) ? num : null;
}

// Fungsi untuk membuka modal dan mengisi seluruh detail kos berdasarkan ID
function bukaModalKos(idKos) {
  kosTerpilih = allKosData.find((item) => Number(item.id) === Number(idKos));
  if (!kosTerpilih) return;

  // Reset input form pemesanan tiap kali membuka kos baru
  kodeVoucherAktif = '';
  redeemInput.value = '';
  redeemMsg.classList.add('hidden');

  // Isi data detail kos
  document.getElementById('modal-img').src = kosTerpilih.gambar || '';
  document.getElementById('modal-img').alt = kosTerpilih.nama || 'Foto Kos';
  document.getElementById('modal-tipe').textContent = kosTerpilih.tipe || '-';
  document.getElementById('modal-kampus').textContent = kosTerpilih.kampus || '-';
  document.getElementById('modal-rating').textContent = kosTerpilih.rating ? `★ ${kosTerpilih.rating}` : '';
  document.getElementById('modal-title').textContent = kosTerpilih.nama || '-';
  document.getElementById('modal-alamat').textContent = kosTerpilih.alamat || '-';

  // Tampilkan link & peta Google Maps (cek lat/lng, koordinat.lat/lng, atau fallback alamat)
  const lat = parseKoordinat(kosTerpilih.lat ?? kosTerpilih.latitude ?? kosTerpilih.koordinat?.lat);
  const lng = parseKoordinat(kosTerpilih.lng ?? kosTerpilih.longitude ?? kosTerpilih.koordinat?.lng);

  const mapQuery =
    lat != null && lng != null
      ? `${lat},${lng}`
      : [kosTerpilih.nama, kosTerpilih.alamat, kosTerpilih.kota].filter(Boolean).join(', ');

  if (mapQuery) {
    if (modalMapsLink) {
      modalMapsLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
      modalMapsLink.classList.remove('hidden');
      modalMapsLink.classList.add('inline-flex');
    }
    if (modalMapWrap && modalMapFrame) {
      modalMapFrame.src = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`;
      modalMapWrap.classList.remove('hidden');
    }
  } else {
    if (modalMapsLink) {
      modalMapsLink.href = '#';
      modalMapsLink.classList.add('hidden');
      modalMapsLink.classList.remove('inline-flex');
    }
    if (modalMapWrap && modalMapFrame) {
      modalMapFrame.removeAttribute('src');
      modalMapWrap.classList.add('hidden');
    }
  }

  document.getElementById('modal-deskripsi').textContent = kosTerpilih.deskripsi || '-';
  document.getElementById('modal-pemilik').textContent = kosTerpilih.pemilik || '-';
  document.getElementById('modal-sisa').textContent = `Tersedia ${kosTerpilih.sisaKamar ?? 0} kamar`;

  // Cetak semua fasilitas kos
  document.getElementById('modal-fasilitas').innerHTML = (kosTerpilih.fasilitas || [])
    .map((f) => `<span class="px-2.5 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-md">${escapeHtml(f)}</span>`)
    .join('');

  // Tampilkan opsi durasi sewa HANYA yang tersedia di data harga kos ini
  const labelDurasi = {
    jam: 'Per Jam',
    bulan: 'Per Bulan',
    tahun: 'Per Tahun'
  };

  const durasiTersedia = Object.keys(labelDurasi).filter(
    (key) => kosTerpilih.harga && kosTerpilih.harga[key] != null && kosTerpilih.harga[key] > 0
  );

  modalDurasiSelect.innerHTML = durasiTersedia
    .map((key) => `<option value="${key}">${labelDurasi[key]}</option>`)
    .join('');

  // Pilih durasi awal: ikuti filter aktif di Section 2 jika tersedia, selain itu utamakan 'bulan'
  const durasiFilter = durasiSelect.value;
  if (durasiFilter !== 'semua' && durasiTersedia.includes(durasiFilter)) {
    modalDurasiSelect.value = durasiFilter;
  } else if (durasiTersedia.includes('bulan')) {
    modalDurasiSelect.value = 'bulan';
  } else if (durasiTersedia.length > 0) {
    modalDurasiSelect.value = durasiTersedia[0];
  }

  // Isi dropdown lama sewa (1-20 jam / 1-11 bulan / 1-2 tahun) sesuai tipe durasi terpilih
  isiOpsiJumlahDurasi(modalDurasiSelect.value);

  hitungRincianModal();
  kosModal.classList.remove('hidden');
  kosModal.classList.add('flex');
}

// Tutup modal saat klik tombol X atau area gelap di luar kotak
function tutupModalKos() {
  kosModal.classList.add('hidden');
  kosModal.classList.remove('flex');
  if (modalMapFrame) {
    modalMapFrame.removeAttribute('src'); // Kosongkan iframe agar tidak menyimpan peta lama
  }
}

closeModalBtn.addEventListener('click', tutupModalKos);
kosModal.addEventListener('click', (e) => {
  if (e.target === kosModal) tutupModalKos();
});

// Deteksi klik ikon hati (favorit) maupun tombol "Pesan Kos" pada kartu di dalam #kos-grid
kosGrid.addEventListener('click', (e) => {
  // 1. Jika yang diklik adalah ikon hati di pojok kanan atas foto
  const tombolFavorit = e.target.closest('.favorit-card-btn');
  if (tombolFavorit) {
    const idKos = Number(tombolFavorit.dataset.id);
    const svgIcon = tombolFavorit.querySelector('svg');
    let daftarFavorit = getFavoritKos();

    if (daftarFavorit.includes(idKos)) {
      daftarFavorit = daftarFavorit.filter((id) => id !== idKos);
      svgIcon.setAttribute('fill', 'none');
      svgIcon.classList.remove('text-red-500');
      svgIcon.classList.add('text-gray-600');
    } else {
      daftarFavorit.push(idKos);
      svgIcon.setAttribute('fill', 'currentColor');
      svgIcon.classList.remove('text-gray-600');
      svgIcon.classList.add('text-red-500');
    }

    localStorage.setItem(FAVORIT_STORAGE_KEY, JSON.stringify(daftarFavorit));
    renderFavoritDrawer(); // Perbarui angka & isi keranjang hati di navbar
    return;
  }

  // 2. Jika yang diklik adalah tombol "Pesan Kos"
  const tombolPesan = e.target.closest('.pesan-btn');
  if (!tombolPesan) return;

  const idKos = Number(tombolPesan.dataset.id);
  bukaModalKos(idKos);
});

// Saat tipe durasi berganti -> perbarui batas opsi lama sewa lalu hitung ulang harga
modalDurasiSelect.addEventListener('change', () => {
  isiOpsiJumlahDurasi(modalDurasiSelect.value);
  hitungRincianModal();
});

// Saat lama sewa (misal 3 bulan / 5 jam) berganti -> hitung ulang total harga
modalJumlahSelect.addEventListener('change', hitungRincianModal);

// Validasi kode redeem saat tombol "Pakai Kode" diklik
applyRedeemBtn.addEventListener('click', () => {
  const inputKode = redeemInput.value.trim().toUpperCase();
  const voucher = getDaftarVoucher()[inputKode];
  const durasiSaatIni = modalDurasiSelect.value;

  if (!inputKode) {
    redeemMsg.textContent = 'Masukkan kode voucher terlebih dahulu.';
    redeemMsg.className = 'text-xs mt-1.5 font-medium text-red-600';
    redeemMsg.classList.remove('hidden');
    return;
  }

  if (!voucher) {
    kodeVoucherAktif = '';
    redeemMsg.textContent = 'Kode voucher tidak ditemukan.';
    redeemMsg.className = 'text-xs mt-1.5 font-medium text-red-600';
    redeemMsg.classList.remove('hidden');
    hitungRincianModal();
    return;
  }

  if (voucher.aktif === false) {
    kodeVoucherAktif = '';
    redeemMsg.textContent = `Kode ${inputKode} sedang tidak aktif.`;
    redeemMsg.className = 'text-xs mt-1.5 font-medium text-red-600';
    redeemMsg.classList.remove('hidden');
    hitungRincianModal();
    return;
  }

  if (voucher.syaratDurasi !== 'semua' && voucher.syaratDurasi !== durasiSaatIni) {
    kodeVoucherAktif = '';
    redeemMsg.textContent = `Kode ${inputKode} hanya berlaku untuk sewa per ${voucher.syaratDurasi}.`;
    redeemMsg.className = 'text-xs mt-1.5 font-medium text-red-600';
    redeemMsg.classList.remove('hidden');
    hitungRincianModal();
    return;
  }

  // Kode valid
  kodeVoucherAktif = inputKode;
  redeemMsg.textContent = `Berhasil! ${voucher.keterangan}`;
  redeemMsg.className = 'text-xs mt-1.5 font-medium text-emerald-600';
  redeemMsg.classList.remove('hidden');
  hitungRincianModal();
});

// Kirim format pesanan otomatis ke WhatsApp pemilik kos
btnPesanWa.addEventListener('click', () => {
  if (!kosTerpilih) return;

  const namaPemesan = bookingNameInput.value.trim();
  if (!namaPemesan) {
    alert('Silakan isi nama lengkapmu terlebih dahulu.');
    bookingNameInput.focus();
    return;
  }

  const durasi = modalDurasiSelect.value;
  const jumlah = Number(modalJumlahSelect.value) || 1;
  const totalBayar = document.getElementById('modal-total-harga').textContent;

  // Ambil nomor HP dari teks pemilik (mendukung 08xx maupun +628xx)
  const matchNomor = (kosTerpilih.pemilik || '').match(/(?:\+?62|0)8[\d\s-]{7,15}/);
  let nomorWa = '6281200000000';
  if (matchNomor) {
    let digits = matchNomor[0].replace(/\D/g, '');
    if (digits.startsWith('0')) digits = '62' + digits.slice(1);
    nomorWa = digits;
  }

  const teksPesan = [
    `Halo *${kosTerpilih.pemilik}*, saya *${namaPemesan}* ingin memesan kamar kos melalui *KosKita*:`,
    ``,
    `• *Nama Kos:* ${kosTerpilih.nama}`,
    `• *Tipe:* ${kosTerpilih.tipe}`,
    `• *Durasi Sewa:* ${jumlah} ${durasi}`,
    kodeVoucherAktif ? `• *Kode Voucher:* ${kodeVoucherAktif}` : null,
    `• *Estimasi Total:* ${totalBayar}`,
    ``,
    `Apakah kamar masih tersedia? Terima kasih.`
  ]
    .filter(Boolean)
    .join('\n');

  const urlWa = `https://wa.me/${nomorWa}?text=${encodeURIComponent(teksPesan)}`;
  window.open(urlWa, '_blank');
});

// ========================
// 8. Drawer Keranjang Favorit (Ikon Hati di Navbar)
// ========================
const navbarFavoritBtn = document.getElementById('navbar-favorit-btn');
const navbarFavoritIcon = document.getElementById('navbar-favorit-icon');
const navbarFavoritCount = document.getElementById('navbar-favorit-count');
const drawerFavoritCount = document.getElementById('drawer-favorit-count');
const favoritOverlay = document.getElementById('favorit-overlay');
const favoritDrawer = document.getElementById('favorit-drawer');
const closeFavoritBtn = document.getElementById('close-favorit-btn');
const favoritList = document.getElementById('favorit-list');
const favoritFooter = document.getElementById('favorit-footer');
const clearFavoritBtn = document.getElementById('clear-favorit-btn');

function bukaFavoritDrawer() {
  renderFavoritDrawer();
  favoritDrawer.classList.remove('translate-x-full');
  favoritOverlay.classList.remove('hidden');
}

function tutupFavoritDrawer() {
  favoritDrawer.classList.add('translate-x-full');
  favoritOverlay.classList.add('hidden');
}

function renderFavoritDrawer() {
  const daftarId = getFavoritKos();
  const itemFavorit = daftarId
    .map((id) => allKosData.find((kos) => Number(kos.id) === Number(id)))
    .filter(Boolean);

  // Update angka di ikon hati navbar & judul drawer
  navbarFavoritCount.textContent = daftarId.length;
  drawerFavoritCount.textContent = daftarId.length;

  // Warnai ikon hati menjadi merah penuh jika sudah ada item tersimpan
  if (daftarId.length > 0) {
    navbarFavoritIcon.setAttribute('fill', 'currentColor');
    navbarFavoritIcon.classList.add('text-red-500');
  } else {
    navbarFavoritIcon.setAttribute('fill', 'none');
    navbarFavoritIcon.classList.remove('text-red-500');
  }

  // Jika belum ada kos favorit
  if (itemFavorit.length === 0) {
    favoritFooter.classList.add('hidden');
    favoritList.innerHTML = `
      <div class="text-center py-12 px-4">
        <p class="font-outfit font-bold text-base text-gray-800">Belum ada kos favorit</p>
        <p class="text-xs text-gray-500 mt-1">Klik ikon hati pada kartu kos di katalog untuk menyimpannya di sini.</p>
      </div>
    `;
    return;
  }

  // Tampilkan daftar kos favorit seperti isi keranjang
  favoritFooter.classList.remove('hidden');
  favoritList.innerHTML = itemFavorit
    .map((kos) => {
      const { durasi, hargaAkhir } = getInfoHarga(kos, 'bulan');
      return `
        <div class="flex gap-3 p-3 bg-gray-50 border border-gray-200 rounded-xl">
          <img src="${escapeHtml(kos.gambar || '')}" alt="${escapeHtml(kos.nama)}" class="w-16 h-16 rounded-lg object-cover shrink-0">
          <div class="flex-1 min-w-0">
            <p class="text-[11px] font-semibold text-emerald-600 truncate">${escapeHtml(kos.tipe)} &bull; ${escapeHtml(kos.kampus)}</p>
            <h4 class="font-outfit font-bold text-sm text-gray-900 truncate">${escapeHtml(kos.nama)}</h4>
            <p class="text-xs font-bold text-emerald-700 mt-0.5">${formatRupiah(hargaAkhir)} <span class="font-normal text-gray-500">/ ${durasi}</span></p>
            <div class="mt-2 flex items-center gap-2">
              <button type="button" data-id="${escapeHtml(kos.id)}" class="open-favorit-modal px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold rounded-lg transition-colors cursor-pointer">
                Lihat &amp; Pesan
              </button>
              <button type="button" data-id="${escapeHtml(kos.id)}" class="remove-favorit-item px-2 py-1 text-red-600 hover:bg-red-50 text-[11px] font-medium rounded-lg transition-colors cursor-pointer">
                Hapus
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

navbarFavoritBtn.addEventListener('click', bukaFavoritDrawer);
closeFavoritBtn.addEventListener('click', tutupFavoritDrawer);
favoritOverlay.addEventListener('click', tutupFavoritDrawer);

// Tutup modal atau drawer favorit saat menekan tombol Esc
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!kosModal.classList.contains('hidden')) tutupModalKos();
    if (!favoritOverlay.classList.contains('hidden')) tutupFavoritDrawer();
    if (daftarKosModal && !daftarKosModal.classList.contains('hidden')) tutupDaftarKosModal();
  }
});

// Aksi tombol di dalam daftar keranjang favorit (Lihat & Pesan / Hapus satu item)
favoritList.addEventListener('click', (e) => {
  const btnLihat = e.target.closest('.open-favorit-modal');
  if (btnLihat) {
    const idKos = Number(btnLihat.dataset.id);
    tutupFavoritDrawer();
    bukaModalKos(idKos);
    return;
  }

  const btnHapus = e.target.closest('.remove-favorit-item');
  if (btnHapus) {
    const idKos = Number(btnHapus.dataset.id);
    const sisaFavorit = getFavoritKos().filter((id) => id !== idKos);
    localStorage.setItem(FAVORIT_STORAGE_KEY, JSON.stringify(sisaFavorit));
    renderFavoritDrawer();
    applyFilters(); // Kembalikan warna ikon hati pada kartu di katalog
  }
});

// Kosongkan semua favorit jika pengguna menekan tombol hapus semua
clearFavoritBtn.addEventListener('click', () => {
  localStorage.removeItem(FAVORIT_STORAGE_KEY);
  renderFavoritDrawer();
  applyFilters(); // Kembalikan warna semua ikon hati pada kartu di katalog
});

// ==========================
// 9. FAQ
// ==========================
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach((item) => {
  const btn = item.querySelector('.faq-btn');
  const content = item.querySelector('.faq-content');
  const icon = item.querySelector('.faq-icon');

  btn.addEventListener('click', () => {
    const isOpen = !content.classList.contains('hidden');

    // Tutup semua item FAQ terlebih dahulu
    faqItems.forEach((otherItem) => {
      otherItem.querySelector('.faq-content').classList.add('hidden');
      otherItem.querySelector('.faq-btn').setAttribute('aria-expanded', 'false');
      otherItem.classList.remove('border-emerald-500', 'bg-emerald-50/40');
      otherItem.classList.add('border-gray-200', 'bg-white');

      const otherIcon = otherItem.querySelector('.faq-icon');
      otherIcon.classList.remove('rotate-180', 'text-emerald-600');
      otherIcon.classList.add('text-gray-500');
    });

    // Jika sebelumnya tertutup, buka item yang diklik
    if (!isOpen) {
      content.classList.remove('hidden');
      btn.setAttribute('aria-expanded', 'true');
      item.classList.remove('border-gray-200', 'bg-white');
      item.classList.add('border-emerald-500', 'bg-emerald-50/40');
      icon.classList.remove('text-gray-500');
      icon.classList.add('rotate-180', 'text-emerald-600');
    }
  });
});

// ==========================
// 10. Form Kontak Singkat (Section 5 - Sinkron ke Admin)
// ==========================
const contactForm = document.getElementById('contact-form');
const contactName = document.getElementById('contact-name');
const contactWa = document.getElementById('contact-wa');
const contactMessage = document.getElementById('contact-message');
const contactFeedback = document.getElementById('contact-feedback');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const nama = contactName.value.trim();
  const wa = contactWa.value.trim();
  const pesan = contactMessage ? contactMessage.value.trim() : '';

  let daftarPesan = [];
  try {
    daftarPesan = JSON.parse(localStorage.getItem(PESAN_STORAGE_KEY) || '[]') || [];
  } catch {
    daftarPesan = [];
  }

  daftarPesan.unshift({
    id: `MSG-${String(Date.now()).slice(-6)}`,
    nama,
    wa,
    pesan,
    tanggal: new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }),
    status: 'Belum Dibaca'
  });
  localStorage.setItem(PESAN_STORAGE_KEY, JSON.stringify(daftarPesan));

  contactFeedback.textContent = `Terima kasih, ${nama}! Pesanmu telah terkirim. Admin KosKita akan segera menghubungimu ke nomor ${wa}.`;
  contactFeedback.classList.remove('hidden');
  contactForm.reset();

  setTimeout(() => {
    contactFeedback.classList.add('hidden');
  }, 6000);
});

// ==========================
// 11. Modal Pendaftaran Kos (Menunggu Tinjauan Tim)
// ==========================
const ADMIN_WA_NUMBER = '6281234567890'; // Sama dengan nomor Admin KosKita di Section 5

const openDaftarKosBtns = document.querySelectorAll('.open-daftar-kos-btn');
const daftarKosModal = document.getElementById('daftar-kos-modal');
const closeDaftarKosBtn = document.getElementById('close-daftar-kos-btn');
const tabDaftarFormBtn = document.getElementById('tab-daftar-form');
const tabDaftarRiwayatBtn = document.getElementById('tab-daftar-riwayat');
const daftarRiwayatCount = document.getElementById('daftar-riwayat-count');
const daftarPanelForm = document.getElementById('daftar-panel-form');
const daftarPanelSuccess = document.getElementById('daftar-panel-success');
const daftarPanelRiwayat = document.getElementById('daftar-panel-riwayat');
const daftarKosForm = document.getElementById('daftar-kos-form');
const daftarFormError = document.getElementById('daftar-form-error');
const btnKirimWaPengajuan = document.getElementById('btn-kirim-wa-pengajuan');
const btnLihatRiwayat = document.getElementById('btn-lihat-riwayat');
const btnDaftarLagi = document.getElementById('btn-daftar-lagi');
const btnSelesaiDaftar = document.getElementById('btn-selesai-daftar');
const riwayatPengajuanList = document.getElementById('riwayat-pengajuan-list');

// Ambil daftar pengajuan kos yang tersimpan di localStorage
function getPengajuanKos() {
  try {
    return JSON.parse(localStorage.getItem(PENGAJUAN_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

// Susun URL WhatsApp ke Admin KosKita berisi ringkasan pengajuan kos baru
function buatUrlWaPengajuan(item) {
  const rincianHarga = [
    item.harga?.jam ? `Jam: ${formatRupiah(item.harga.jam)}` : null,
    item.harga?.bulan ? `Bulan: ${formatRupiah(item.harga.bulan)}` : null,
    item.harga?.tahun ? `Tahun: ${formatRupiah(item.harga.tahun)}` : null
  ]
    .filter(Boolean)
    .join(', ');

  const teks = [
    `Halo *Admin KosKita*, saya baru mengirim pengajuan pendaftaran kos untuk ditinjau:`,
    ``,
    `• *Kode Pengajuan:* ${item.id}`,
    `• *Nama Kos:* ${item.nama}`,
    `• *Tipe:* ${item.tipe}`,
    `• *Kampus Terdekat:* ${item.kampus}`,
    `• *Area / Kota:* ${item.kota}`,
    `• *Alamat:* ${item.alamat}`,
    `• *Pemilik:* ${item.pemilik}`,
    `• *Sisa Kamar:* ${item.sisaKamar} kamar`,
    `• *Harga:* ${rincianHarga || '-'}`,
    item.diskonPersen > 0 ? `• *Diskon Promo:* ${item.diskonPersen}%` : null,
    item.fasilitas?.length ? `• *Fasilitas:* ${item.fasilitas.join(', ')}` : null,
    item.lokasiMaps ? `• *Maps / Koordinat:* ${item.lokasiMaps}` : null,
    item.gambar ? `• *Link Foto:* ${item.gambar}` : null,
    `• *Deskripsi:* ${item.deskripsi}`,
    ``,
    `Mohon bantuannya untuk ditinjau. Terima kasih.`
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${ADMIN_WA_NUMBER}?text=${encodeURIComponent(teks)}`;
}

// Atur tab aktif di dalam modal pendaftaran kos ('form' | 'riwayat' | 'success')
function switchDaftarPanel(panel) {
  daftarPanelForm.classList.toggle('hidden', panel !== 'form');
  daftarPanelSuccess.classList.toggle('hidden', panel !== 'success');
  daftarPanelRiwayat.classList.toggle('hidden', panel !== 'riwayat');

  if (panel === 'riwayat') {
    tabDaftarRiwayatBtn.classList.remove('text-gray-600', 'font-medium', 'hover:bg-gray-100');
    tabDaftarRiwayatBtn.classList.add('bg-emerald-600', 'text-white', 'font-semibold', 'shadow-sm');
    tabDaftarFormBtn.classList.remove('bg-emerald-600', 'text-white', 'font-semibold', 'shadow-sm');
    tabDaftarFormBtn.classList.add('text-gray-600', 'font-medium', 'hover:bg-gray-100');
    renderRiwayatPengajuan();
  } else {
    tabDaftarFormBtn.classList.remove('text-gray-600', 'font-medium', 'hover:bg-gray-100');
    tabDaftarFormBtn.classList.add('bg-emerald-600', 'text-white', 'font-semibold', 'shadow-sm');
    tabDaftarRiwayatBtn.classList.remove('bg-emerald-600', 'text-white', 'font-semibold', 'shadow-sm');
    tabDaftarRiwayatBtn.classList.add('text-gray-600', 'font-medium', 'hover:bg-gray-100');
  }
}

// Render daftar status pengajuan kos di tab "Status Pengajuan"
function renderRiwayatPengajuan() {
  const daftar = getPengajuanKos();
  daftarRiwayatCount.textContent = daftar.length;

  if (daftar.length === 0) {
    riwayatPengajuanList.innerHTML = `
      <div class="text-center py-12 px-4 bg-gray-50 border border-gray-200 rounded-xl">
        <p class="font-outfit font-bold text-base text-gray-800">Belum ada pengajuan kos</p>
        <p class="text-xs text-gray-500 mt-1">Isi Form Pendaftaran untuk mengajukan kos agar ditinjau tim KosKita.</p>
      </div>
    `;
    return;
  }

  riwayatPengajuanList.innerHTML = daftar
    .map((item) => {
      const hargaUtama = item.harga?.bulan
        ? `${formatRupiah(item.harga.bulan)} / bulan`
        : item.harga?.tahun
          ? `${formatRupiah(item.harga.tahun)} / tahun`
          : item.harga?.jam
            ? `${formatRupiah(item.harga.jam)} / jam`
            : '-';

      const badgeClass =
        item.status === 'Disetujui'
          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
          : item.status === 'Ditolak'
            ? 'bg-red-50 border-red-200 text-red-700'
            : 'bg-amber-50/50 border-amber-200 text-amber-700';

      return `
        <div class="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-[11px] font-semibold text-gray-500">${escapeHtml(item.id)} &bull; ${escapeHtml(item.tanggalPengajuan)}</span>
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${badgeClass}">
              ${escapeHtml(item.status)}
            </span>
          </div>
          <div>
            <h4 class="font-outfit font-bold text-base text-gray-900">${escapeHtml(item.nama)}</h4>
            <p class="text-xs text-emerald-700 font-medium">${escapeHtml(item.tipe)} &bull; ${escapeHtml(item.kampus)}</p>
            <p class="text-xs text-gray-500 mt-0.5">${escapeHtml(item.alamat)}</p>
            ${item.catatanAdmin ? `<p class="mt-1 text-[11px] font-medium text-red-600">Catatan: ${escapeHtml(item.catatanAdmin)}</p>` : ''}
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200 text-xs">
            <span class="font-semibold text-gray-800">${hargaUtama} <span class="font-normal text-gray-500">(${escapeHtml(item.sisaKamar)} kamar)</span></span>
            <div class="flex items-center gap-2">
              <a href="${buatUrlWaPengajuan(item)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold rounded-lg transition-colors">
                Kirim ke WA
              </a>
              <button type="button" data-id="${escapeHtml(item.id)}" class="hapus-pengajuan-btn px-2 py-1 text-red-600 hover:bg-red-50 text-[11px] font-medium rounded-lg transition-colors cursor-pointer">
                Hapus
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

function bukaDaftarKosModal() {
  closeMenu(); // Tutup drawer menu HP jika tombol ditekan dari menu mobile
  daftarFormError.classList.add('hidden');
  daftarRiwayatCount.textContent = getPengajuanKos().length;
  switchDaftarPanel('form');
  daftarKosModal.classList.remove('hidden');
  daftarKosModal.classList.add('flex');
}

function tutupDaftarKosModal() {
  daftarKosModal.classList.add('hidden');
  daftarKosModal.classList.remove('flex');
}

openDaftarKosBtns.forEach((btn) => {
  btn.addEventListener('click', bukaDaftarKosModal);
});

closeDaftarKosBtn.addEventListener('click', tutupDaftarKosModal);
btnSelesaiDaftar.addEventListener('click', tutupDaftarKosModal);
daftarKosModal.addEventListener('click', (e) => {
  if (e.target === daftarKosModal) tutupDaftarKosModal();
});

tabDaftarFormBtn.addEventListener('click', () => switchDaftarPanel('form'));
tabDaftarRiwayatBtn.addEventListener('click', () => switchDaftarPanel('riwayat'));
btnLihatRiwayat.addEventListener('click', () => switchDaftarPanel('riwayat'));
btnDaftarLagi.addEventListener('click', () => {
  daftarFormError.classList.add('hidden');
  switchDaftarPanel('form');
});

// Proses kirim pengajuan kos (disimpan sebagai antrean tinjauan, TIDAK langsung masuk katalog)
daftarKosForm.addEventListener('submit', (e) => {
  e.preventDefault();
  daftarFormError.classList.add('hidden');

  const hargaJamVal = Number(document.getElementById('daftar-harga-jam').value);
  const hargaBulanVal = Number(document.getElementById('daftar-harga-bulan').value);
  const hargaTahunVal = Number(document.getElementById('daftar-harga-tahun').value);
  const diskonRaw = Number(document.getElementById('daftar-diskon').value) || 0;

  const hargaJam = hargaJamVal > 0 ? Math.round(hargaJamVal) : null;
  const hargaBulan = hargaBulanVal > 0 ? Math.round(hargaBulanVal) : null;
  const hargaTahun = hargaTahunVal > 0 ? Math.round(hargaTahunVal) : null;

  // Pastikan minimal 1 tarif durasi diisi
  if (!hargaJam && !hargaBulan && !hargaTahun) {
    daftarFormError.textContent = 'Isi minimal satu harga sewa (per jam, per bulan, atau per tahun).';
    daftarFormError.classList.remove('hidden');
    return;
  }

  // Kumpulkan fasilitas dari checkbox + input tambahan (dipisahkan koma)
  const fasilitasCek = Array.from(document.querySelectorAll('.daftar-fasilitas-cb:checked')).map((el) => el.value);
  const fasilitasLain = document
    .getElementById('daftar-fasilitas-lain')
    .value.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const fasilitas = [...new Set([...fasilitasCek, ...fasilitasLain])];

  const namaPemilik = document.getElementById('daftar-pemilik-nama').value.trim();
  const waPemilik = document.getElementById('daftar-pemilik-wa').value.trim();

  const pengajuanBaru = {
    id: `REQ-${String(Date.now()).slice(-6)}`,
    status: 'Menunggu Tinjauan',
    tanggalPengajuan: new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }),
    nama: document.getElementById('daftar-nama').value.trim(),
    tipe: document.getElementById('daftar-tipe').value,
    kampus: document.getElementById('daftar-kampus').value,
    kota: document.getElementById('daftar-kota').value,
    alamat: document.getElementById('daftar-alamat').value.trim(),
    lokasiMaps: document.getElementById('daftar-maps').value.trim() || null,
    pemilik: `${namaPemilik} (${waPemilik})`,
    sisaKamar: Math.max(1, Number(document.getElementById('daftar-sisa').value) || 1),
    harga: {
      jam: hargaJam,
      bulan: hargaBulan,
      tahun: hargaTahun
    },
    diskonPersen: Math.min(100, Math.max(0, Math.round(diskonRaw))),
    fasilitas,
    gambar: document.getElementById('daftar-gambar').value.trim() || null,
    deskripsi: document.getElementById('daftar-deskripsi').value.trim()
  };

  // Simpan di urutan paling atas pada localStorage
  const daftarLama = getPengajuanKos();
  daftarLama.unshift(pengajuanBaru);
  localStorage.setItem(PENGAJUAN_STORAGE_KEY, JSON.stringify(daftarLama));
  daftarRiwayatCount.textContent = daftarLama.length;

  // Tampilkan informasi konfirmasi & siapkan link konfirmasi WA ke Admin
  document.getElementById('success-nama-kos').textContent = pengajuanBaru.nama;
  document.getElementById('success-kode-pengajuan').textContent = pengajuanBaru.id;
  document.getElementById('success-detail-kos').textContent = `${pengajuanBaru.tipe} • ${pengajuanBaru.kampus} • ${pengajuanBaru.tanggalPengajuan}`;
  btnKirimWaPengajuan.href = buatUrlWaPengajuan(pengajuanBaru);

  daftarKosForm.reset();
  switchDaftarPanel('success');
});

// Hapus satu item pengajuan dari daftar riwayat lokal
riwayatPengajuanList.addEventListener('click', (e) => {
  const btnHapus = e.target.closest('.hapus-pengajuan-btn');
  if (!btnHapus) return;

  const idHapus = btnHapus.dataset.id;
  const sisa = getPengajuanKos().filter((item) => item.id !== idHapus);
  localStorage.setItem(PENGAJUAN_STORAGE_KEY, JSON.stringify(sisa));
  renderRiwayatPengajuan();
});

// Inisialisasi angka badge riwayat pengajuan saat halaman pertama kali dibuka
daftarRiwayatCount.textContent = getPengajuanKos().length;