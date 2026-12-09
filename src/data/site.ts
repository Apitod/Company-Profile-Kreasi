import type { GalleryData } from "./types";

export const brand = {
  name: "Kreasi Management",
  legal: "Kreasi Management",
  tagline: "Kreatif & Sinergi",
  slogan: "Creating Ideas, Building Synergy, Delivering Growth.",
  intro:
    "Kreasi Management merancang dan menjalankan acara untuk anak dan sekolah: karnaval, lomba, jalan sehat, sampai program bermain berbulan-bulan di area mall.",
  city: "Makassar",
  /**
   * Nomor diambil dari nama file aset dokumentasi yang dikirim via WhatsApp.
   * Konfirmasi ke Pak Zul sebelum dipakai untuk kampanye berbayar.
   */
  whatsapp: "6281324106492",
  /** Nama yang dipakai di tombol & materi kontak. */
  contactName: "Dzul",
  email: "",
  instagram: "",
};

export const waMessage =
  "Halo Dzul, saya mau tanya soal penyelenggaraan acara edukasi & permainan.";

export const waLink = (message: string = waMessage) =>
  `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(message)}`;

export const nav = [
  { href: "#layanan", label: "Layanan" },
  { href: "#dokumentasi", label: "Dokumentasi" },
  { href: "#mitra", label: "Mitra" },
  { href: "#cara-kerja", label: "Cara kerja" },
  { href: "#tanya", label: "Tanya jawab" },
];

export const services = [
  {
    no: "01",
    title: "Karnaval & festival",
    body: "Rute, barisan kontingen, panggung penilaian, dan pengamanan kerumunan. Kami sudah menjalankan karnaval 5.000 sampai 10.000 siswa dalam satu pagi.",
    tags: ["Karnaval", "Festival", "Pawai"],
  },
  {
    no: "02",
    title: "Lomba anak & siswa",
    body: "Mewarnai, cerdas cermat, sampai try out. Yang kami jaga bukan cuma lombanya, tapi antrean pendaftaran, pembagian meja, dan penjurian yang tidak berlarut.",
    tags: ["Mewarnai", "Cerdas cermat", "Try out"],
  },
  {
    no: "03",
    title: "Jalan sehat & gathering",
    body: "Rute, titik air, hiburan, dan bintang tamu. Cocok untuk komunitas, sekolah, dan instansi yang ingin acara ringan tapi rapi.",
    tags: ["Jalan sehat", "Senam", "Gathering"],
  },
  {
    no: "04",
    title: "Program bermain di mall",
    body: "Format yang berjalan berminggu-minggu sampai berbulan-bulan: area permainan, kreasi anak, dan pendampingan harian yang siap diulang tiap weekend.",
    tags: ["Event mall", "Pop-up", "Long-run"],
  },
];

export const process = [
  {
    step: "01",
    title: "Dengar dulu",
    body: "Jumlah peserta, usia anak, lokasi, tanggal, dan anggaran. Dari sini ketahuan format apa yang realistis — bukan format yang paling meriah di proposal.",
  },
  {
    step: "02",
    title: "Rancang alurnya",
    body: "Kami susun rundown per 15 menit, peta titik keramaian, kebutuhan alat, dan jumlah kru. Termasuk rencana kalau hujan atau peserta datang lebih banyak.",
  },
  {
    step: "03",
    title: "Jalankan di lapangan",
    body: "Tim lapangan memegang area masing-masing dengan pembagian tugas tertulis, jadi tidak semua orang menumpuk di satu panggung.",
  },
  {
    step: "04",
    title: "Rapikan setelahnya",
    body: "Dokumentasi per acara, rekap peserta, dan evaluasi singkat. Bahan ini yang kami pakai lagi saat acara berikutnya.",
  },
];

export const reasons = [
  {
    title: "Terbiasa keramaian anak",
    body: "Karnaval 10.000 siswa dan lomba mewarnai 1.500 anak bukan angka di proposal — itu acara yang sudah kami jalankan.",
  },
  {
    title: "Satu tim, satu penanggung jawab",
    body: "Sekolah dan panitia cukup bicara dengan satu orang yang memegang rundown, bukan berpindah-pindah vendor.",
  },
  {
    title: "Rundown yang bisa dipegang kru",
    body: "Instruksi dibagi per area dan per jam, sehingga acara tetap jalan walau satu titik telat.",
  },
  {
    title: "Dokumentasi jadi bahan promosi",
    body: "Setiap acara pulang membawa foto dan catatan yang bisa langsung dipakai sekolah untuk laporan dan publikasi.",
  },
];

export const faq = [
  {
    q: "Bisa menangani acara di luar Makassar?",
    a: "Untuk acara berskala besar, koordinasi lokasi di luar kota bisa dibahas. Yang paling menentukan adalah jumlah hari dan kebutuhan alat di lokasi.",
  },
  {
    q: "Berapa lama sebelumnya harus menghubungi?",
    a: "Idealnya 3–6 minggu untuk acara sekolah, dan lebih awal untuk karnaval atau event mall karena perlu izin lokasi serta koordinasi lintas pihak.",
  },
  {
    q: "Apakah bisa hanya menyediakan kru lapangan?",
    a: "Bisa. Ada panitia yang sudah punya konsep dan hanya butuh tim eksekusi lapangan. Format kerja seperti ini kami bahas terpisah dari paket penuh.",
  },
  {
    q: "Bagaimana dengan dokumentasi foto?",
    a: "Dokumentasi termasuk bagian yang kami rapikan setelah acara. Contoh hasilnya bisa dilihat di bagian dokumentasi di halaman ini.",
  },
];

export const stats = {
  /** Angka dihitung dari nama folder aset, bukan klaim pemasaran. */
  carnivalParticipants: "22.000+",
  carnivalNote: "peserta karnaval 2016–2018",
  yearRange: "2013–2026",
  yearNote: "rentang dokumentasi",
};

export const galleryMeta = (data: GalleryData) => ({
  categories: data.categoryCount,
  photos: data.totalPhotos,
});
