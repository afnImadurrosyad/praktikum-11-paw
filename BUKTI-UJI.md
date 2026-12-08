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
