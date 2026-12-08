# Bukti Uji — Praktikum 11 PAW (FastAPI)

Semua respons di bawah ini adalah hasil pengujian nyata di mesin ini
(8 Des 2026), bukan karangan. Perintah yang dipakai: server dijalankan
dengan `uvicorn main:app --port 8000` (setara `fastapi dev main.py`),
pengujian endpoint dengan `curl`, halaman KRS diuji dengan headless Chrome.

NIM: 124140125 — A = 5, B = 2 — batas bawaan GET /matkul = 5 + A = 10.

## Bagian 1: Mengenal FastAPI dan Server Pertama

### 1.1 Menjalankan server FastAPI pertama

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt   # fastapi[standard] -> fastapi 0.165.2
uvicorn main:app --port 8000
```

Server jalan dan membalas:

```
GET / -> HTTP 200
{"pesan": "API KRS berjalan"}
```

### 1.2 Buka / dan /docs, coba Execute pada endpoint beranda

- `GET /docs` -> HTTP 200, 1006 byte, judul halaman "API KRS - Swagger UI".
- Endpoint beranda diuji dengan `GET /` dan membalas HTTP 200
  `{"pesan": "API KRS berjalan"}` (permintaan yang sama dengan yang dikirim
  tombol Execute di /docs).

### 1.3 Pasang CORS untuk http://localhost:3000

Preflight dari origin http://localhost:3000:

```
OPTIONS /matkul
Origin: http://localhost:3000
Access-Control-Request-Method: GET

HTTP/1.1 200 OK
access-control-allow-origin: http://localhost:3000
access-control-allow-methods: DELETE, GET, HEAD, OPTIONS, PATCH, POST, PUT, QUERY
access-control-max-age: 600
```

### 1.4 Pesan Console halaman KRS P7 sebelum dan sesudah CORS

Halaman KRS (`krs-p7/`, Next.js di http://localhost:3000) mengambil data
dari http://localhost:8000/matkul. Pesan Console direkam dengan headless
Chrome (`--enable-logging=stderr`).

Sebelum CORS dipasang (server tanpa CORSMiddleware):

```
"Access to fetch at 'http://localhost:8000/matkul' from origin
'http://localhost:3000' has been blocked by CORS policy: No
'Access-Control-Allow-Origin' header is present on the requested resource."
"Gagal mengambil data matkul: TypeError: Failed to fetch"
```

Halaman menampilkan "Gagal mengambil data dari http://localhost:8000/matkul."
dan 0 kartu mata kuliah.

Sesudah CORS dipasang (server dengan CORSMiddleware):

```
"Gagal mengambil data matkul: Error: HTTP 404"
```

Tidak ada lagi galat CORS: fetch sampai ke server dan mendapat respons HTTP
normal. Kode 404 di tahap ini benar karena endpoint GET /matkul baru dibuat
di Bagian 2. Setelah Bagian 2 selesai, halaman yang sama diuji ulang dengan
headless Chrome dan menampilkan 4 kartu `<article>` (Pengembangan Aplikasi
Web, Pengembangan Aplikasi Mobile, Basis Data, Kerja Praktik) tanpa pesan
gagal.

## Bagian 2: Routing: Path dan Query Parameter

### 2.1 GET /matkul dengan query sks dan batas bawaan 5 + A = 10

```
GET /matkul
[{"kode":"IF25-22014","nama":"Pengembangan Aplikasi Web","sks":3},
 {"kode":"IF25-22017","nama":"Pengembangan Aplikasi Mobile","sks":3},
 {"kode":"IF25-21012","nama":"Basis Data","sks":3},
 {"kode":"IF25-21099","nama":"Kerja Praktik","sks":2}]

GET /matkul?sks=3
[{"kode":"IF25-22014",...,"sks":3},{"kode":"IF25-22017",...,"sks":3},
 {"kode":"IF25-21012",...,"sks":3}]   (3 item)

GET /matkul?sks=2
[{"kode":"IF25-21099","nama":"Kerja Praktik","sks":2}]   (1 item)

GET /matkul?batas=2
[{"kode":"IF25-22014",...},{"kode":"IF25-22017",...}]   (2 item)
```

### 2.2 GET /matkul/{kode}, 404 bila tidak ada

```
GET /matkul/IF25-22014 -> HTTP 200
{"kode":"IF25-22014","nama":"Pengembangan Aplikasi Web","sks":3}

GET /matkul/IF99-99999 -> HTTP 404
{"detail":"Mata kuliah tidak ditemukan"}
```

### 2.3 Uji /matkul?sks=tiga di /docs, catat isi respons 422

```
GET /matkul?sks=tiga -> HTTP 422
{"detail":[{"type":"int_parsing","loc":["query","sks"],
  "msg":"Input should be a valid integer, unable to parse string as an integer",
  "input":"tiga"}]}
```

Jadi loc = `["query", "sks"]`, msg =
"Input should be a valid integer, unable to parse string as an integer".

### 2.4 GET /halo/{nama}

```
GET /halo/Afnan -> HTTP 200
{"pesan":"Halo, Afnan!"}
```

## Bagian 3: Request dan Response Model

### 3.1 MatkulIn dan MatkulOut

Aturan validasi (lembar hands-on): kode berpola `IF00-00000`
(regex `^IF\d{2}-\d{5}$`), nama minimal 3 huruf, SKS 1 sampai 6.

### 3.2 POST /matkul, 201; kode yang sudah ada ditolak 409

```
POST /matkul {"kode":"IF25-22020","nama":"Jaringan Komputer","sks":3}
-> HTTP 201
{"kode":"IF25-22020","nama":"Jaringan Komputer","sks":3}

POST /matkul {"kode":"IF25-22020","nama":"Jaringan Komputer","sks":3} (lagi)
-> HTTP 409
{"detail":"Kode sudah ada"}
```

### 3.3 Empat body salah di /docs, loc dan msg tiap respons 422

Body salah 1, kode tidak berpola:

```
POST /matkul {"kode":"XX123","nama":"Basis Data","sks":3} -> HTTP 422
{"detail":[{"type":"string_pattern_mismatch","loc":["body","kode"],
  "msg":"String should match pattern '^IF\\d{2}-\\d{5}$'","input":"XX123"}]}
```

loc = `["body", "kode"]`, msg =
"String should match pattern '^IF\d{2}-\d{5}$'".

Body salah 2, nama kurang dari 3 huruf:

```
POST /matkul {"kode":"IF25-22020","nama":"AB","sks":3} -> HTTP 422
{"detail":[{"type":"string_too_short","loc":["body","nama"],
  "msg":"String should have at least 3 characters","input":"AB"}]}
```

loc = `["body", "nama"]`, msg = "String should have at least 3 characters".

Body salah 3, SKS diisi 9 (di luar 1-6):

```
POST /matkul {"kode":"IF25-22020","nama":"Basis Data","sks":9} -> HTTP 422
{"detail":[{"type":"less_than_equal","loc":["body","sks"],
  "msg":"Input should be less than or equal to 6","input":9}]}
```

loc = `["body", "sks"]`, msg = "Input should be less than or equal to 6".

Body salah 4, tanpa SKS:

```
POST /matkul {"kode":"IF25-22020","nama":"Basis Data"} -> HTTP 422
{"detail":[{"type":"missing","loc":["body","sks"],
  "msg":"Field required",
  "input":{"kode":"IF25-22020","nama":"Basis Data"}}]}
```

loc = `["body", "sks"]`, msg = "Field required".

### 3.4 PUT /matkul/{kode}, 404 bila kode tidak ada

```
PUT /matkul/IF25-22020 {"kode":"IF25-22020","nama":"Jaringan Komputer Lanjut","sks":2}
-> HTTP 200
{"kode":"IF25-22020","nama":"Jaringan Komputer Lanjut","sks":2}

PUT /matkul/IF99-99999 {"kode":"IF99-99999","nama":"Tidak Ada","sks":3}
-> HTTP 404
{"detail":"Mata kuliah tidak ditemukan"}
```

## Bagian 4: REST, Keamanan, dan Next.js

### 4.1 Lima endpoint CRUD /matkul dengan kode status yang tepat

DELETE ditambahkan di bagian ini (PUT sudah ada di Bagian 3):

```
DELETE /matkul/IF25-22020 -> HTTP 204 (tanpa isi)
DELETE /matkul/IF25-22020 (lagi) -> HTTP 404
{"detail":"Mata kuliah tidak ditemukan"}
```

Lima endpoint CRUD yang lengkap: GET / (beranda), GET /matkul, GET
/matkul/{kode}, POST /matkul (201/409), PUT /matkul/{kode} (404 bila
tidak ada), DELETE /matkul/{kode} (204/404), plus GET /halo/{nama}.

### 4.2 Uji setiap endpoint di /docs (data salah 422, kode tidak ada 404)

Uji ujung-ke-ujung dengan server baru (data awal 4 item), semua dalam satu
rangkaian:

```
GET /                              -> 200 {"pesan":"API KRS berjalan"}
GET /matkul                        -> 200 (4 item)
GET /matkul/IF25-21012             -> 200 {"kode":"IF25-21012","nama":"Basis Data","sks":3}
GET /matkul/IF99-99999             -> 404 {"detail":"Mata kuliah tidak ditemukan"}
POST /matkul valid                 -> 201 {"kode":"IF25-22020","nama":"Jaringan Komputer","sks":3}
POST /matkul duplikat              -> 409 {"detail":"Kode sudah ada"}
POST /matkul sks 9                 -> 422 loc ["body","sks"],
                                     msg "Input should be less than or equal to 6"
PUT /matkul/IF25-22020             -> 200 {"kode":"IF25-22020","nama":"Jaringan Komputer","sks":2}
PUT /matkul/IF99-99999             -> 404 {"detail":"Mata kuliah tidak ditemukan"}
DELETE /matkul/IF25-22020          -> 204 (tanpa isi)
DELETE /matkul/IF25-22020 (lagi)   -> 404 {"detail":"Mata kuliah tidak ditemukan"}
GET /halo/Afnan                    -> 200 {"pesan":"Halo, Afnan!"}
GET /matkul (akhir)                -> 200 (kembali 4 item awal)
```

### 4.3 CORSMiddleware dan sambungan halaman KRS P7

CORS sudah dipasang di Bagian 1 (lihat bukti 1.3 dan 1.4). Setelah Bagian 2,
halaman KRS yang sama menampilkan 4 kartu mata kuliah dari
http://localhost:8000/matkul tanpa pesan gagal (diuji dengan headless
Chrome, lihat bukti 1.4).

### 4.4 Formulir tambah menampilkan pesan 422 di dekat kolomnya

Formulir di halaman KRS diuji nyata dengan browser otomatis
(Playwright + Chromium) di http://localhost:3000/:

- Awal: 4 kartu mata kuliah tampil.
- Isi formulir dengan SKS 9 lalu kirim: pesan
  "Input should be less than or equal to 6" muncul di dekat kolom SKS
  (elemen `<small role="alert">`), jumlah kartu tetap 4.
- Isi formulir dengan kode IF25-22021, nama "Kecerdasan Buatan", SKS 3
  lalu kirim: pesan berhasil "Berhasil menambah Kecerdasan Buatan
  (IF25-22021)." tampil, jumlah kartu menjadi 5, kartu baru berbunyi
  "Kecerdasan Buatan IF25-22021 - 3 SKS".
- Pesan Console saat uji: hanya catatan pemuatan sumber yang gagal
  ("Failed to load resource: the server responded with a status of 404
  (Not Found)" dan "... 422 (Unprocessable Entity)"), tidak ada galat
  aplikasi.
