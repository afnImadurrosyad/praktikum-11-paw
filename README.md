# Praktikum 11 PAW: Kerangka Kerja FastAPI

Tugas Praktikum Minggu 11, Pertemuan 11 mata kuliah Pengembangan Aplikasi Web
(IF25-22014), sesi 61 "Kerangka Kerja FastAPI" di kuliah.mhabibalgifari.web.id.

Nama: Afnan Imadurrosyad — NIM: 124140125 — Kelas: RB

Nilai A (digit terakhir NIM) = 5, nilai B (digit kedua dari belakang) = 2.
Batas bawaan GET /matkul adalah 5 + A = 10.

## Isi repo

- `main.py` — API KRS (FastAPI): GET daftar dan detail, POST, PUT, DELETE,
  plus CORSMiddleware untuk http://localhost:3000.
- `requirements.txt` — `fastapi[standard]`.
- `krs-p7/` — halaman KRS (Next.js) yang mengambil data dari
  http://localhost:8000/matkul dan mengirim POST lewat formulir.
- `BUKTI-UJI.md` — hasil pengujian nyata tiap endpoint dan halaman.
- `JAWABAN-DRAF.md` — draf jawaban tiap soal beserta tautan commit.

## Cara menjalankan

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
fastapi dev main.py
```

API berjalan di http://localhost:8000, dokumentasi interaktif di
http://localhost:8000/docs. Halaman KRS dijalankan dari `krs-p7/` dengan
`npm install` lalu `npm run dev` (http://localhost:3000).

Data disimpan di list Python dan hilang saat server dimatikan.
