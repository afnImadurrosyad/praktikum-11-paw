# Draf Jawaban — Tugas Praktikum Minggu 11 (FastAPI)

> PENTING: Ini DRAF. Baca tiap draf di bawah ini, lalu tulis ulang dengan
> kata-kata kamu sendiri sebelum ditempel ke situs kuliah. Situs meminta
> soal penjelasan ditulis dengan kalimat sendiri, dan soal kode ditempeli
> tautan commit spesifik (bukan hanya tautan repo).

Repo: https://github.com/afnImadurrosyad/praktikum-11-paw

NIM: 124140125 — A = 5, B = 2 — batas bawaan GET /matkul = 5 + A = 10.
Bukti pengujian lengkap ada di `BUKTI-UJI.md`.

## Bagian 1: Mengenal FastAPI dan Server Pertama

### 1.1 Jalankan server FastAPI pertama dari folder starter/ hands-on P11

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/4a14149ea57053c66b45c4bb66d668d784cdb94e

Draf: Saya menjalankan server dari folder starter dengan `pip install -r
requirements.txt` lalu `uvicorn main:app --port 8000`. Server berjalan dan
`GET /` membalas `{"pesan": "API KRS berjalan"}`.

### 1.2 Buka / dan /docs, lalu coba Execute pada endpoint beranda

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/4a14149ea57053c66b45c4bb66d668d784cdb94e

Draf: Halaman /docs terbuka (HTTP 200, judul "API KRS - Swagger UI").
Execute pada endpoint beranda (GET /) membalas HTTP 200
`{"pesan": "API KRS berjalan"}`.

### 1.3 Pasang CORS untuk http://localhost:3000

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/4a14149ea57053c66b45c4bb66d668d784cdb94e

Draf: Saya menambahkan CORSMiddleware dengan
`allow_origins=["http://localhost:3000"]`. Preflight OPTIONS dari origin
http://localhost:3000 membalas header
`access-control-allow-origin: http://localhost:3000`.

### 1.4 Jalankan halaman KRS P7 dan catat pesan di Console sebelum dan sesudah CORS dipasang

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/4a14149ea57053c66b45c4bb66d668d784cdb94e

Draf: Sebelum CORS dipasang, Console menampilkan "Access to fetch at
'http://localhost:8000/matkul' from origin 'http://localhost:3000' has been
blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present
on the requested resource." dan "Gagal mengambil data matkul: TypeError:
Failed to fetch"; halaman menampilkan pesan gagal dan 0 kartu. Sesudah CORS
dipasang, tidak ada lagi galat CORS; setelah endpoint /matkul selesai
(Bagian 2), halaman menampilkan 4 kartu mata kuliah.

## Bagian 2: Routing: Path dan Query Parameter

### 2.1 Kerjakan TODO 1: GET /matkul dengan query sks opsional dan batas bawaan 5 + A

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/13d96083ce11bf40320ba2807dbd7686a432b2d9

Draf: Saya menambahkan GET /matkul dengan query `sks` (opsional) dan
`batas` (bawaan 5 + A = 10). Uji: `/matkul` membalas 4 item,
`/matkul?sks=3` membalas 3 item, `/matkul?sks=2` membalas 1 item,
`/matkul?batas=2` membalas 2 item.

### 2.2 Kerjakan TODO 2: GET /matkul/{kode} yang membalas 404 bila tidak ada

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/13d96083ce11bf40320ba2807dbd7686a432b2d9

Draf: `GET /matkul/IF25-22014` membalas 200 dengan datanya.
`GET /matkul/IF99-99999` membalas 404
`{"detail": "Mata kuliah tidak ditemukan"}`.

### 2.3 Uji /matkul?sks=tiga di /docs dan catat isi respons 422

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/13d96083ce11bf40320ba2807dbd7686a432b2d9

Draf: `GET /matkul?sks=tiga` membalas 422 dengan loc `["query", "sks"]`
dan msg "Input should be a valid integer, unable to parse string as an
integer", karena `sks` harus bilangan bulat sedangkan "tiga" bukan angka.

### 2.4 Tambahkan GET /halo/{nama} yang membalas pesan sapaan

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/13d96083ce11bf40320ba2807dbd7686a432b2d9

Draf: Saya menambahkan GET /halo/{nama} yang membalas pesan sapaan.
`GET /halo/Afnan` membalas `{"pesan": "Halo, Afnan!"}`.

## Bagian 3: Request dan Response Model

### 3.1 Tulis MatkulIn dan MatkulOut dengan aturan kode, nama, dan SKS

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/db8b333f336fd06f29d33cc94553c3022fe988d1

Draf: MatkulIn memakai aturan kode berpola `^IF\d{2}-\d{5}$`, nama minimal
3 huruf, dan SKS 1 sampai 6. MatkulOut dipakai sebagai model respons
dengan kolom kode, nama, dan sks.

### 3.2 Tulis POST /matkul yang membalas 201; kode yang sudah ada ditolak 409

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/db8b333f336fd06f29d33cc94553c3022fe988d1

Draf: POST data baru membalas 201 dengan datanya. POST dengan kode yang
sama sekali lagi membalas 409 `{"detail": "Kode sudah ada"}`.

### 3.3 Kirim empat body salah di /docs, catat loc dan msg setiap respons 422

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/db8b333f336fd06f29d33cc94553c3022fe988d1

Draf:

- Kode "XX123" (tidak berpola): loc `["body", "kode"]`, msg "String should
  match pattern '^IF\d{2}-\d{5}$'".
- Nama "AB" (kurang dari 3 huruf): loc `["body", "nama"]`, msg "String
  should have at least 3 characters".
- SKS 9 (di luar 1-6): loc `["body", "sks"]`, msg "Input should be less
  than or equal to 6".
- Tanpa SKS: loc `["body", "sks"]`, msg "Field required".

### 3.4 Tulis PUT /matkul/{kode} yang membalas 404 bila kode tidak ada

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/db8b333f336fd06f29d33cc94553c3022fe988d1

Draf: PUT pada kode yang ada membalas 200 dengan data yang sudah diubah.
PUT pada IF99-99999 membalas 404
`{"detail": "Mata kuliah tidak ditemukan"}`.

## Bagian 4: REST, Keamanan, dan Next.js

### 4.1 Lengkapi lima endpoint CRUD /matkul dengan data di list Python dan kode status yang tepat

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/609c9c83304c50992c12eaaa2cc98516b7a6ccfc

Draf: Lima endpoint CRUD sudah lengkap: GET daftar, GET detail, POST
(201 bila berhasil, 409 bila kode sudah ada), PUT (200 bila berhasil, 404
bila kode tidak ada), dan DELETE (204 bila berhasil, 404 bila kode tidak
ada). DELETE pada kode yang ada membalas 204 tanpa isi; DELETE sekali lagi
membalas 404.

### 4.2 Uji setiap endpoint di /docs, termasuk data salah (422) dan kode yang tidak ada (404)

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/609c9c83304c50992c12eaaa2cc98516b7a6ccfc

Draf: Saya menguji semua endpoint dalam satu rangkaian: GET / 200, GET
/matkul 200 (4 item), GET detail 200, GET kode tidak ada 404, POST benar
201, POST duplikat 409, POST SKS 9 422, PUT ada 200, PUT tidak ada 404,
DELETE ada 204, DELETE lagi 404, dan GET /halo 200. Setelah rangkaian
selesai, daftar kembali ke 4 item awal.

### 4.3 Pasang CORSMiddleware untuk http://localhost:3000, lalu sambungkan halaman KRS P7

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/609c9c83304c50992c12eaaa2cc98516b7a6ccfc

Draf: CORSMiddleware untuk http://localhost:3000 sudah dipasang (lihat
Bagian 1). Halaman KRS mengambil data dari http://localhost:8000/matkul
dan menampilkan 4 kartu mata kuliah tanpa pesan gagal.

### 4.4 Formulir tambah menampilkan pesan dari detail respons 422 di dekat kolomnya

Tautan commit: https://github.com/afnImadurrosyad/praktikum-11-paw/commit/609c9c83304c50992c12eaaa2cc98516b7a6ccfc

Draf: Formulir tambah mengirim POST ke API. Saat saya isi SKS 9, pesan
"Input should be less than or equal to 6" muncul di dekat kolom SKS dan
jumlah kartu tetap 4. Saat saya isi data benar (IF25-22021, Kecerdasan
Buatan, 3 SKS), muncul pesan "Berhasil menambah Kecerdasan Buatan
(IF25-22021)." dan jumlah kartu menjadi 5.
