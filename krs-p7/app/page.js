"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API = "http://localhost:8000/matkul";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [status, setStatus] = useState("memuat");

  useEffect(() => {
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
  }, []);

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
    </main>
  );
}
