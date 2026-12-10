// Data acara disimpan sebagai object JavaScript.
const seminar = {
  nama: "Seminar Kewirausahaan",
  tema: "Mulai Ide Kecil, Bangun Bisnis Besar",
  tanggal: "20 Desember 2026",
  jadwal: [
    { waktu: "08.00–08.30", kegiatan: "Registrasi peserta", keterangan: "Pengecekan dan kehadiran peserta." },
    { waktu: "08.30–09.00", kegiatan: "Pembukaan", keterangan: "Pembukaan acara dan sambutan." },
    { waktu: "09.00–11.00", kegiatan: "Materi kewirausahaan", keterangan: "Mengenal peluang dan dasar membangun usaha." },
    { waktu: "11.00–12.00", kegiatan: "Sesi tanya jawab", keterangan: "Diskusi bersama pemateri." },
    { waktu: "13.00–14.30", kegiatan: "Praktik ide bisnis", keterangan: "Menyusun gambaran awal ide usaha." },
    { waktu: "14.30–15.00", kegiatan: "Penutupan", keterangan: "Kesimpulan dan dokumentasi." }
  ]
};

const hargaTiket = { Reguler: 50000, VIP: 100000 };
const STORAGE_KEY = "entrepreneurHubPeserta";

// Helper untuk format angka menjadi Rupiah.
function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", maximumFractionDigits: 0
  }).format(angka);
}

// Looping untuk menampilkan jadwal acara ke halaman beranda.
function tampilkanJadwal() {
  const wadah = document.getElementById("scheduleList");
  if (!wadah) return;

  wadah.innerHTML = seminar.jadwal.map((item) => `
    <article class="schedule-item">
      <div class="schedule-time">${item.waktu}</div>
      <div><strong>${item.kegiatan}</strong><p>${item.keterangan}</p></div>
    </article>
  `).join("");
}

// Mengambil data peserta dari LocalStorage.
function ambilPeserta() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

// Menyimpan data peserta ke LocalStorage.
function simpanPeserta(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Menu navigasi untuk layar HP.
function aturMenu() {
  const tombol = document.getElementById("menuToggle");
  const menu = document.getElementById("navLinks");
  if (tombol && menu) {
    tombol.addEventListener("click", () => menu.classList.toggle("open"));
  }
}

// Memperbarui ringkasan harga tiket.
function aturRingkasanTiket() {
  const jenis = document.getElementById("jenisTiket");
  const jumlah = document.getElementById("jumlah");
  if (!jenis || !jumlah) return;

  function perbarui() {
    let qty = Number(jumlah.value);
    if (!Number.isFinite(qty) || qty < 1) qty = 1;
    const harga = hargaTiket[jenis.value];
    document.getElementById("ticketPrice").textContent = formatRupiah(harga);
    document.getElementById("ticketQty").textContent = qty;
    document.getElementById("ticketTotal").textContent = formatRupiah(harga * qty);
  }
  jenis.addEventListener("change", perbarui);
  jumlah.addEventListener("input", perbarui);
  perbarui();
}

// Validasi sederhana sebelum data pendaftaran disimpan.
function aturFormPendaftaran() {
  const form = document.getElementById("registrationForm");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // Kosongkan pesan error sebelumnya.
    ["namaError", "emailError", "teleponError", "jumlahError", "persetujuanError"]
      .forEach((id) => document.getElementById(id).textContent = "");

    const nama = document.getElementById("nama").value.trim();
    const email = document.getElementById("email").value.trim();
    const telepon = document.getElementById("telepon").value.trim();
    const jenis = document.getElementById("jenisTiket").value;
    const jumlah = Number(document.getElementById("jumlah").value);
    const catatan = document.getElementById("catatan").value.trim();
    const setuju = document.getElementById("persetujuan").checked;

    let valid = true;
    if (nama.length < 3) {
      document.getElementById("namaError").textContent = "Nama minimal 3 karakter.";
      valid = false;
    }
    const polaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!polaEmail.test(email)) {
      document.getElementById("emailError").textContent = "Masukkan alamat email yang valid.";
      valid = false;
    }
    if (!/^08[0-9]{8,11}$/.test(telepon)) {
      document.getElementById("teleponError").textContent = "Nomor HP harus diawali 08 dan berisi 10–13 digit.";
      valid = false;
    }
    if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 5) {
      document.getElementById("jumlahError").textContent = "Jumlah tiket minimal 1 dan maksimal 5.";
      valid = false;
    }
    if (!setuju) {
      document.getElementById("persetujuanError").textContent = "Centang persetujuan terlebih dahulu.";
      valid = false;
    }
    if (!valid) return;

    const dataPeserta = ambilPeserta();
    const pesertaBaru = {
      id: Date.now(),
      nama, email, telepon, jenis, jumlah, catatan,
      total: hargaTiket[jenis] * jumlah
    };

    dataPeserta.push(pesertaBaru);
    simpanPeserta(dataPeserta);
    document.getElementById("formMessage").textContent =
      "Pendaftaran berhasil disimpan! Membuka halaman data peserta...";
    form.reset();
    document.getElementById("jumlah").value = 1;
    aturRingkasanTiket();
    setTimeout(() => window.location.href = "peserta.html", 900);
  });
}

// Menampilkan tabel, ringkasan jumlah, dan fitur hapus peserta.
function tampilkanPeserta(data = ambilPeserta()) {
  const tabel = document.getElementById("participantTable");
  if (!tabel) return;

  const semuaData = ambilPeserta();
  const totalTiket = semuaData.reduce((hasil, peserta) => hasil + peserta.jumlah, 0);
  const totalUang = semuaData.reduce((hasil, peserta) => hasil + peserta.total, 0);

  document.getElementById("totalPeserta").textContent = semuaData.length;
  document.getElementById("totalTiket").textContent = totalTiket;
  document.getElementById("totalPendapatan").textContent = formatRupiah(totalUang);

  if (data.length === 0) {
    tabel.innerHTML = '<tr><td colspan="7" class="empty-state">Data peserta tidak ditemukan.</td></tr>';
    return;
  }

  // Looping data peserta menjadi baris tabel.
  tabel.innerHTML = data.map((peserta, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHTML(peserta.nama)}</td>
      <td>${escapeHTML(peserta.email)}</td>
      <td><span class="ticket-pill">${peserta.jenis}</span></td>
      <td>${peserta.jumlah}</td>
      <td>${formatRupiah(peserta.total)}</td>
      <td><button class="delete-btn" data-id="${peserta.id}" type="button">Hapus</button></td>
    </tr>
  `).join("");

  // EventListener untuk tombol hapus pada setiap baris.
  tabel.querySelectorAll(".delete-btn").forEach((tombol) => {
    tombol.addEventListener("click", () => {
      const yakin = confirm("Yakin ingin menghapus data peserta ini?");
      if (!yakin) return;
      const id = Number(tombol.dataset.id);
      const dataBaru = ambilPeserta().filter((peserta) => peserta.id !== id);
      simpanPeserta(dataBaru);
      tampilkanPeserta(dataBaru);
    });
  });
}

// Mencegah teks input peserta dibaca sebagai HTML.
function escapeHTML(teks) {
  return String(teks).replace(/[&<>"']/g, (karakter) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[karakter]);
}

// jQuery dipakai untuk pencarian/filter data peserta.
function aturPencarianJQuery() {
  if (typeof window.jQuery === "undefined") return;
  $("#searchPeserta").on("input", function () {
    const kataKunci = $(this).val().toLowerCase();
    const hasil = ambilPeserta().filter((peserta) =>
      peserta.nama.toLowerCase().includes(kataKunci) ||
      peserta.email.toLowerCase().includes(kataKunci)
    );
    tampilkanPeserta(hasil);
  });
  $("#resetSearch").on("click", function () {
    $("#searchPeserta").val("");
    tampilkanPeserta();
  });
}

// Jalankan fungsi yang diperlukan setelah halaman selesai dimuat.
document.addEventListener("DOMContentLoaded", () => {
  aturMenu();
  tampilkanJadwal();
  aturRingkasanTiket();
  aturFormPendaftaran();
  tampilkanPeserta();
  aturPencarianJQuery();
});