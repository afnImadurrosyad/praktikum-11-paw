from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

# Bagian 1 (soal 1.3): izinkan halaman Next.js di http://localhost:3000
# memanggil API ini dari browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]

@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}

# Bagian 2 (soal 2.1): GET /matkul, query sks opsional, batas bawaan 5 + A.
# A = 5 (digit terakhir NIM 124140125), jadi batas bawaan = 10.
@app.get("/matkul")
def daftar_matkul(sks: int | None = None, batas: int = 10):
    hasil = DATA
    if sks is not None:
        hasil = [m for m in hasil if m["sks"] == sks]
    return hasil[:batas]

# Bagian 2 (soal 2.2): GET /matkul/{kode}, 404 bila kode tidak ada.
@app.get("/matkul/{kode}")
def detail_matkul(kode: str):
    for m in DATA:
        if m["kode"] == kode:
            return m
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# Bagian 2 (soal 2.4): GET /halo/{nama} membalas pesan sapaan.
@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}!"}

# Bagian 3 (soal 3.1): model MatkulIn dan MatkulOut.
# Aturan validasi (lembar hands-on): kode berpola IF00-00000,
# nama minimal 3 huruf, SKS 1 sampai 6.
class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)

class MatkulOut(BaseModel):
    kode: str
    nama: str
    sks: int

# Bagian 3 (soal 3.2): POST /matkul, 201 bila berhasil,
# 409 bila kode sudah ada.
@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(matkul: MatkulIn):
    for m in DATA:
        if m["kode"] == matkul.kode:
            raise HTTPException(status_code=409, detail="Kode sudah ada")
    DATA.append(matkul.model_dump())
    return DATA[-1]

# Bagian 3 (soal 3.4): PUT /matkul/{kode}, 404 bila kode tidak ada.
@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, matkul: MatkulIn):
    for m in DATA:
        if m["kode"] == kode:
            m["nama"] = matkul.nama
            m["sks"] = matkul.sks
            return m
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# Bagian 4 (soal 4.1): DELETE /matkul/{kode}, 204 bila berhasil,
# 404 bila kode tidak ada.
@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str):
    for i, m in enumerate(DATA):
        if m["kode"] == kode:
            del DATA[i]
            return None
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
