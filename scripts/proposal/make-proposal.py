#!/usr/bin/env python3
"""
make-proposal.py — proposal kerja sama Kreasi Management (.docx)

Jalankan dari root proyek:
  uv run --with python-docx --python 3.13 python scripts/proposal/make-proposal.py

Sumber data: src/data/gallery.json (rekam jejak) dan src/data/partners.json (mitra).
Output: "Asset Company Profile/Proposal Kreasi Management.docx"
"""

import json
from datetime import date
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "Asset Company Profile" / "Proposal Kreasi Management.docx"
GALLERY = json.loads((ROOT / "src" / "data" / "gallery.json").read_text())
PARTNERS = json.loads((ROOT / "src" / "data" / "partners.json").read_text())

NAVY = RGBColor(0x16, 0x21, 0x3E)
BLUE = RGBColor(0x2A, 0x63, 0xF0)
GREY = RGBColor(0x5B, 0x65, 0x84)
DARK = RGBColor(0x2B, 0x2B, 0x2B)

BRAND = "Kreasi Management"
TAGLINE = "Kreatif & Sinergi"
SLOGAN = "Creating Ideas, Building Synergy, Delivering Growth."
CITY = "Makassar"
CONTACT = "Dzul"
PHONE_DISPLAY = "0813 2410 6492"
PHONE_WA = "6281324106492"

BULAN = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
]


# ---------------------------------------------------------------- util
def shade(cell, hex_color: str):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:fill"), hex_color)
    tcPr.append(shd)


def cell_text(cell, text, bold=False, color=DARK, size=9.5, align=None):
    cell.text = ""
    p = cell.paragraphs[0]
    if align is not None:
        p.alignment = align
    run = p.add_run(text)
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    run.font.name = "Calibri"


def bottom_rule(paragraph, color="2A63F0", size=8):
    pPr = paragraph._p.get_or_add_pPr()
    borders = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), str(size))
    bottom.set(qn("w:space"), "6")
    bottom.set(qn("w:color"), color)
    borders.append(bottom)
    pPr.append(borders)


def spacing(paragraph, before=0, after=6, line=1.25):
    pf = paragraph.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = line


def para(doc, text, size=10.5, color=DARK, bold=False, italic=False, after=7, before=0, align=None):
    p = doc.add_paragraph()
    if align is not None:
        p.alignment = align
    run = p.add_run(text)
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    run.font.name = "Calibri"
    spacing(p, before=before, after=after)
    return p


def h1(doc, text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.size = Pt(15)
    run.font.bold = True
    run.font.color.rgb = NAVY
    run.font.name = "Calibri"
    spacing(p, before=14, after=10, line=1.1)
    bottom_rule(p)
    return p


def h2(doc, text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.size = Pt(11.5)
    run.font.bold = True
    run.font.color.rgb = BLUE
    run.font.name = "Calibri"
    spacing(p, before=10, after=4, line=1.15)
    return p


def bullet(doc, text, bold_prefix=None):
    p = doc.add_paragraph(style="List Bullet")
    if bold_prefix:
        r = p.add_run(bold_prefix)
        r.font.bold = True
        r.font.size = Pt(10.5)
        r.font.color.rgb = NAVY
        r.font.name = "Calibri"
    run = p.add_run(text)
    run.font.size = Pt(10.5)
    run.font.color.rgb = DARK
    run.font.name = "Calibri"
    spacing(p, after=3, line=1.2)
    return p


def numbered(doc, text, bold_prefix=None):
    p = doc.add_paragraph(style="List Number")
    if bold_prefix:
        r = p.add_run(bold_prefix)
        r.font.bold = True
        r.font.size = Pt(10.5)
        r.font.color.rgb = NAVY
        r.font.name = "Calibri"
    run = p.add_run(text)
    run.font.size = Pt(10.5)
    run.font.color.rgb = DARK
    run.font.name = "Calibri"
    spacing(p, after=4, line=1.2)
    return p


def page_number_footer(section):
    p = section.footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(f"{BRAND} — {TAGLINE}   ·   ")
    run.font.size = Pt(8)
    run.font.color.rgb = GREY
    run.font.name = "Calibri"

    field = OxmlElement("w:fldSimple")
    field.set(qn("w:instr"), "PAGE")
    p._p.append(field)


def table(doc, headers, rows, widths=None, header_fill="16213E"):
    t = doc.add_table(rows=1, cols=len(headers))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = True

    hdr = t.rows[0].cells
    for i, text in enumerate(headers):
        cell_text(hdr[i], text, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF), size=9.5)
        shade(hdr[i], header_fill)

    for r in rows:
        cells = t.add_row().cells
        for i, text in enumerate(r):
            cell_text(cells[i], str(text), size=9.5)

    for row in t.rows:
        for i, c in enumerate(row.cells):
            if widths:
                c.width = Cm(widths[i])
    return t


# ---------------------------------------------------------------- data
cats = [c for c in GALLERY["categories"] if c["photoCount"] > 0]

# Acara yang tidak punya folder dokumentasi, tapi tercatat oleh pemilik.
EXTRA_ROWS = [
    {"title": "Living Plaza", "year": "2006", "audience": "1.200 peserta"},
]

# Acara yang selalu ditaruh paling atas, urut sesuai daftar ini.
PIN_FIRST = ["Living Plaza"]

table_rows = [
    {"title": c["title"], "year": c["year"], "audience": c["audience"]} for c in cats
] + EXTRA_ROWS


def urut(r):
    if r["title"] in PIN_FIRST:
        return (0, PIN_FIRST.index(r["title"]), 0)
    return (1, 0 if r["year"] else 1, -(int(r["year"]) if r["year"] else 0))


table_rows.sort(key=urut)
named_partners = [p["name"] for p in PARTNERS["partners"] if not p["name"].lower().startswith("mitra ")]

total_photos = GALLERY["totalPhotos"]
total_cats = GALLERY["categoryCount"]

# ---------------------------------------------------------------- document
doc = Document()

section = doc.sections[0]
section.page_width = Cm(21)
section.page_height = Cm(29.7)
section.top_margin = Cm(2.4)
section.bottom_margin = Cm(2.2)
section.left_margin = Cm(2.6)
section.right_margin = Cm(2.4)

style = doc.styles["Normal"]
style.font.name = "Calibri"
style.font.size = Pt(10.5)
style.font.color.rgb = DARK

page_number_footer(section)

# ---------- COVER
logo = ROOT / "public" / "img" / "brand" / "logo.png"
if logo.exists():
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.add_run().add_picture(str(logo), width=Cm(6.2))
    spacing(p, before=40, after=18)

para(doc, "PROPOSAL KERJA SAMA", size=10, color=BLUE, bold=True,
     align=WD_ALIGN_PARAGRAPH.CENTER, before=10, after=10)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run(BRAND)
run.font.size = Pt(30)
run.font.bold = True
run.font.color.rgb = NAVY
run.font.name = "Calibri"
spacing(p, after=2, line=1.05)

para(doc, TAGLINE, size=15, color=BLUE, align=WD_ALIGN_PARAGRAPH.CENTER, after=18)
para(doc, SLOGAN, size=9.5, color=GREY, italic=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=26)
para(doc, f"Manajemen acara edukasi & permainan — {CITY}", size=10.5, color=DARK,
     align=WD_ALIGN_PARAGRAPH.CENTER, after=60)

para(doc, date.today().strftime(f"{BULAN[date.today().month - 1]} %Y"), size=10.5, color=DARK,
     align=WD_ALIGN_PARAGRAPH.CENTER, after=30)

para(doc, f"Diajukan oleh: {CONTACT}  ·  WhatsApp {PHONE_DISPLAY}", size=10, color=GREY,
     align=WD_ALIGN_PARAGRAPH.CENTER, after=2)

doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

# ---------- 1. RINGKASAN
h1(doc, "1. Ringkasan")
para(doc,
     f"{BRAND} adalah penyelenggara acara yang menangani perencanaan sekaligus eksekusi kegiatan edukasi "
     f"dan permainan untuk anak, sekolah, komunitas, dan pusat perbelanjaan. Sejak 2006 kami mengerjakan "
     f"karnaval berskala ribuan peserta, lomba anak, jalan sehat, hingga program bermain yang berjalan "
     f"berbulan-bulan di area mal.")
para(doc,
     f"Halaman ini merangkum layanan, rekam jejak, cara kerja, dan mitra kami. Lampiran dokumentasi visual "
     f"dapat dilihat langsung pada situs profil perusahaan, memuat {total_photos} foto dari {total_cats} "
     f"kategori acara.")

# ---------- 2. TENTANG
h1(doc, "2. Tentang Kreasi Management")
para(doc,
     "Kami bekerja pada dua hal sekaligus: merancang ide acara yang layak dijalankan, dan memastikan "
     "eksekusinya rapi di lapangan. Dua hal itu jarang datang bersamaan — dan di situlah nilai kami.")
bullet(doc, "satu penanggung jawab yang memegang rundown, peserta, dan dokumentasi;",
       bold_prefix="Satu pintu koordinasi — ")
bullet(doc, "dibagi per area dan per jam, sehingga acara tetap jalan walau satu titik terlambat;",
       bold_prefix="Rundown yang bisa dipegang kru — ")
bullet(doc, "setiap acara pulang membawa foto dan catatan yang bisa langsung dipakai sekolah untuk laporan "
            "dan publikasi.",
       bold_prefix="Arsip yang berguna setelah acara — ")

# ---------- 3. LAYANAN
h1(doc, "3. Layanan")

h2(doc, "3.1 Karnaval & festival")
para(doc, "Rute, barisan kontingen, panggung penilaian, dan pengamanan kerumunan. Kami sudah menjalankan "
          "karnaval 5.000 sampai 10.000 siswa dalam satu pagi.", after=4)

h2(doc, "3.2 Lomba anak & siswa")
para(doc, "Mewarnai, cerdas cermat, sampai try out. Yang kami jaga bukan hanya lombanya, tetapi antrean "
          "pendaftaran, pembagian meja, dan penjurian yang tidak berlarut.", after=4)

h2(doc, "3.3 Jalan sehat & gathering")
para(doc, "Rute, titik air, hiburan, dan bintang tamu. Cocok untuk komunitas, sekolah, dan instansi yang "
          "ingin acara ringan namun tetap rapi.", after=4)

h2(doc, "3.4 Program bermain di mal")
para(doc, "Format yang berjalan berminggu-minggu sampai berbulan-bulan: area permainan, kreasi anak, dan "
          "pendampingan harian yang siap diulang tiap akhir pekan.", after=4)

doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

# ---------- 4. REKAM JEJAK
h1(doc, "4. Rekam Jejak")
para(doc, "Sebagian acara yang dokumentasinya kami simpan dan izinkan ditampilkan.", after=8)

rows = []
for i, c in enumerate(table_rows, start=1):
    rows.append([i, c["title"], c["year"] or "—", c["audience"] or "—"])

table(doc, ["No", "Acara", "Tahun", "Peserta"], rows, widths=[1.4, 7.6, 2.0, 4.4])

para(doc, "Karnaval 2016–2018 sendiri tercatat melibatkan lebih dari 22.000 peserta.", size=9.5,
     color=GREY, italic=True, before=8)

# ---------- 5. CARA KERJA
h1(doc, "5. Cara Kerja")
numbered(doc, "Jumlah peserta, usia anak, lokasi, tanggal, dan anggaran. Dari sini ketahuan format apa "
              "yang realistis — bukan format yang paling meriah di proposal.", bold_prefix="Dengar dulu. ")
numbered(doc, "Kami susun rundown per 15 menit, peta titik keramaian, kebutuhan alat, dan jumlah kru. "
              "Termasuk rencana bila hujan atau peserta datang lebih banyak.", bold_prefix="Rancang alurnya. ")
numbered(doc, "Tim lapangan memegang area masing-masing dengan pembagian tugas tertulis, sehingga tidak "
              "semua orang menumpuk di satu panggung.", bold_prefix="Jalankan di lapangan. ")
numbered(doc, "Dokumentasi per acara, rekap peserta, dan evaluasi singkat — bahan yang kami pakai lagi "
              "saat acara berikutnya.", bold_prefix="Rapikan setelahnya. ")

# ---------- 6. MITRA
h1(doc, "6. Mitra & Pendukung")
para(doc,
     "Logo mitra yang tercatat pada arsip kerja sama kami, mencakup merek produk anak dan keluarga, "
     "lembaga pendidikan, instansi pemerintah, media, serta komunitas.", after=6)
para(doc, ", ".join(named_partners) + ".", size=9.5, color=DARK, after=6)

# ---------- 7. MENGAPA
h1(doc, "7. Mengapa Kreasi Management")
bullet(doc, "Karnaval 10.000 siswa dan lomba mewarnai 1.500 anak bukan angka di proposal — itu acara yang "
            "sudah kami jalankan.", bold_prefix="Terbiasa keramaian anak. ")
bullet(doc, "Sekolah dan panitia cukup berbicara dengan satu orang yang memegang rundown, bukan "
            "berpindah-pindah vendor.", bold_prefix="Satu tim, satu penanggung jawab. ")
bullet(doc, "Instruksi dibagi per area dan per jam, sehingga acara tetap berjalan walau satu titik telat.",
       bold_prefix="Rundown yang bisa dipegang kru. ")
bullet(doc, "Setiap acara pulang membawa foto dan catatan yang bisa langsung dipakai sekolah untuk "
            "laporan dan publikasi.", bold_prefix="Dokumentasi jadi bahan promosi. ")

# ---------- 8. PENUTUP
h1(doc, "8. Penutup")
para(doc,
     "Kami terbuka untuk berdiskusi lebih dulu tanpa proposal panjang: cukup jumlah peserta, usia anak, "
     "lokasi, dan perkiraan tanggal. Dari informasi itu kami bisa memberi gambaran format acara dan "
     "kebutuhan lapangannya.")
para(doc, "Terima kasih atas perhatian dan kesempatan yang diberikan.", after=16)

p = doc.add_paragraph()
run = p.add_run("Hubungi kami")
run.font.size = Pt(10)
run.font.bold = True
run.font.color.rgb = GREY
spacing(p, before=6, after=2)
para(doc, f"{CONTACT} — {BRAND}", size=12, color=NAVY, bold=True, after=2)
para(doc, f"WhatsApp {PHONE_DISPLAY}", size=11, color=BLUE, bold=True, after=2)
para(doc, f"wa.me/{PHONE_WA}", size=9.5, color=GREY, after=2)

OUT.parent.mkdir(parents=True, exist_ok=True)
doc.save(OUT)
print(f"OK  {OUT.relative_to(ROOT)}")
print(f"    {len(table_rows)} acara di tabel rekam jejak, {len(named_partners)} mitra")
