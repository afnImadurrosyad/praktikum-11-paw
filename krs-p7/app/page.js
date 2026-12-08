"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API = "http://localhost:8000/matkul";
const KOSONG = { kode: "", nama: "", sks: "" };

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [status, setStatus] = useState("memuat");
  const [form, setForm] = useState(KOSONG);
  const [galat, setGalat] = useState({});
  const [pesan, setPesan] = useState("");

  function muat() {
    fetch(API)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setMatkul(data);
        setStatus("ok");
      })
      .catch((err) => {
        console.error("Gagal mengambil data matkul:", err);
        setStatus("gagal");
      });
  }

  useEffect(muat, []);

  function ubah(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Bagian 4 (soal 4.3/4.4): formulir mengirim POST ke API. Bila API
  // membalas 422, pesan detail[0].msg (dan pesan tiap kolom lain) tampil
  // di dekat kolomnya; bila 201, tampil pesan berhasil.
  async function kirim(e) {
    e.preventDefault();
    setGalat({});
    setPesan("");
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sks: Number(form.sks) }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 201) {
      setPesan(`Berhasil menambah ${data.nama} (${data.kode}).`);
      setForm(KOSONG);
      muat();
    } else if (res.status === 422) {
      const perKolom = {};
      for (const d of data.detail || []) {
        const kolom = d.loc[d.loc.length - 1];
        if (!perKolom[kolom]) perKolom[kolom] = d.msg;
      }
      setGalat(perKolom);
    } else if (res.status === 409) {
      setGalat({ kode: data.detail || "Kode sudah ada" });
    } else {
      setGalat({ umum: "Terjadi kesalahan. Coba lagi." });
    }
  }

  return (
    <main>
      <h1>Mata kuliah</h1>
      {status === "memuat" && <p>Memuat data mata kuliah...</p>}
      {status === "gagal" && (
        <p role="alert">Gagal mengambil data dari {API}.</p>
      )}
      {status === "ok" &&
        matkul.map((m) => (
          <KartuMatkul
            key={m.kode}
            kode={m.kode}
            nama={m.nama}
            sks={m.sks}
          />
        ))}

      <h2>Tambah mata kuliah</h2>
      <form onSubmit={kirim}>
        <p>
          <label>
            Kode
            <input
              name="kode"
              value={form.kode}
              onChange={ubah}
              placeholder="IF25-22020"
            />
          </label>
          {galat.kode && <small role="alert">{galat.kode}</small>}
        </p>
        <p>
          <label>
            Nama
            <input
              name="nama"
              value={form.nama}
              onChange={ubah}
              placeholder="Jaringan Komputer"
            />
          </label>
          {galat.nama && <small role="alert">{galat.nama}</small>}
        </p>
        <p>
          <label>
            SKS
            <input
              name="sks"
              type="number"
              value={form.sks}
              onChange={ubah}
              placeholder="3"
            />
          </label>
          {galat.sks && <small role="alert">{galat.sks}</small>}
        </p>
        {galat.umum && <p role="alert">{galat.umum}</p>}
        <button type="submit">Tambah</button>
        {pesan && <p role="status">{pesan}</p>}
      </form>
    </main>
  );
}
