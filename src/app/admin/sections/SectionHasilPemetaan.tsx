"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
} from "recharts";

/* ======================= PALET WARNA ======================= */
const TONES = [
  "#600DB5", "#9f45bdff", "#b6b0baff",
  "#1a0827ff", "#C885E9", "#2a0a34ff", "#F0C6FB",
];

/* ==================== DATA CONTOH ==================== */
const records = [
  { jenisInstansi: "Pusat", namaInstansi: "BKN", jenisJabatan: "Analis SDMA", usia: 28, gender: "Pria", kategoriNilai: "Optimal", pendidikan: "D3", rekomendasi: "Pelatihan Leadership" },
  { jenisInstansi: "Pusat", namaInstansi: "BPS", jenisJabatan: "Pranata SDMA", usia: 35, gender: "Wanita", kategoriNilai: "Cukup Optimal", pendidikan: "S1", rekomendasi: "Coaching Teknis" },
  { jenisInstansi: "Pusat", namaInstansi: "KEMENKEU", jenisJabatan: "Asesor SDMA", usia: 44, gender: "Pria", kategoriNilai: "Kurang Optimal", pendidikan: "S2", rekomendasi: "Mentoring Senior" },
  { jenisInstansi: "Daerah", namaInstansi: "Pemkot Bogor", jenisJabatan: "Auditor ASN", usia: 31, gender: "Wanita", kategoriNilai: "Optimal", pendidikan: "S1", rekomendasi: "Rotasi Penugasan" },
  { jenisInstansi: "Daerah", namaInstansi: "Pemkot DKI", jenisJabatan: "Pranata SDMA", usia: 39, gender: "Pria", kategoriNilai: "Optimal", pendidikan: "S2", rekomendasi: "Pelatihan Leadership" },
  { jenisInstansi: "Daerah", namaInstansi: "Pemkot Tangsel", jenisJabatan: "Auditor ASN", usia: 51, gender: "Wanita", kategoriNilai: "Cukup Optimal", pendidikan: "S1", rekomendasi: "Coaching Teknis" },
];

/* ======================= KONFIGURASI ======================= */
const KATEGORI = ["Optimal", "Cukup Optimal", "Kurang Optimal"];
const JABATAN = ["Analis SDMA", "Pranata SDMA", "Asesor SDMA", "Auditor ASN"];
const USIA_BUCKETS = ["<=30", "31-40", "41-50", ">50"];
const PENDIDIKAN = ["D3", "D4 / S1", "S2", "S3"];

// Menggunakan 'as const' untuk objek literal agar tipe lebih ketat
const warnaKategori = { Optimal: TONES[0], "Cukup Optimal": TONES[1], "Kurang Optimal": TONES[2] } as const;
const warnaGender = { Pria: TONES[5], Wanita: TONES[6] } as const;
const warnaInstansi = { Pusat: TONES[0], Daerah: TONES[4] } as const;

/* ======================= UTIL ======================= */

// Fungsi untuk membagi usia ke dalam kategori
function toUsiaBucket(usia: number): string {
  if (usia <= 30) return "<=30";
  if (usia <= 40) return "31-40";
  if (usia <= 50) return "41-50";
  return ">50";
}

// Fungsi uniq untuk mendapatkan elemen unik dalam array
function uniq<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

// Fungsi applyFilters yang akan memfilter data berdasarkan jenisInstansi dan namaInstansi
function applyFilters(data: typeof records, jenisInstansi: string, namaInstansi: string) {
  return data.filter((r) => {
    const okJenis = jenisInstansi === "All" || r.jenisInstansi === jenisInstansi;
    const okNama = namaInstansi === "All" || r.namaInstansi === namaInstansi;
    return okJenis && okNama;
  });
}

// Fungsi countBy untuk menghitung berdasarkan kriteria
function countBy<T>(rows: T[], keyFn: (r: T) => string, groupKeys: string[]): { name: string, [key: string]: number }[] {
  const base = groupKeys.reduce((acc, k) => ({ ...acc, [k]: 0 }), {});
  const map: Record<string, Record<string, number>> = {};
  for (const r of rows) {
    const k = keyFn(r);
    if (!map[k]) map[k] = { ...base };
    const g = r.kategoriNilai || "-";
    if (g in map[k]) map[k][g] += 1;
  }
  return Object.entries(map).map(([name, obj]) => ({ name, ...obj }));
}

/* ======================= WRAPPER KARTU ======================= */
const ChartCard = ({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) => (
  <div className="rounded-2xl shadow-lg overflow-hidden border border-gray-100 bg-white">
    <div className="bg-gradient-to-r from-[#600DB5] to-[#3B82F6] text-white p-4">
      <h2 className="text-lg font-bold">{title}</h2>
      {subtitle && <p className="text-sm opacity-80">{subtitle}</p>}
    </div>
    <div className="p-4">{children}</div>
  </div>
);

/* ======================= KOMPONEN ======================= */
export default function DashboardHasilPemetaan() {
  const [jenisInstansi, setJenisInstansi] = useState("All");
  const [namaInstansi, setNamaInstansi] = useState("All");

  const namaInstansiOptions = useMemo(() => {
    const scoped = jenisInstansi === "All" ? records : records.filter((r) => r.jenisInstansi === jenisInstansi);
    return ["All", ...uniq(scoped.map((r) => r.namaInstansi))];
  }, [jenisInstansi]);

  const dataFiltered = useMemo(() => applyFilters(records, jenisInstansi, namaInstansi), [jenisInstansi, namaInstansi]);

  const dataByJabatan = useMemo(() => countBy(dataFiltered, (r) => r.jenisJabatan, KATEGORI)
    .sort((a, b) => JABATAN.indexOf(a.name) - JABATAN.indexOf(b.name)), [dataFiltered]);

  const dataByUsia = useMemo(() => countBy(
    dataFiltered.map((r) => ({ ...r, usiaBucket: toUsiaBucket(r.usia) })),
    (r) => r.usiaBucket, KATEGORI
  ).sort((a, b) => USIA_BUCKETS.indexOf(a.name) - USIA_BUCKETS.indexOf(b.name)), [dataFiltered]);

  const dataGenderGrouped = useMemo(() => {
    const base: Record<string, { name: string; Pria: number; Wanita: number }> = {};
    for (const r of dataFiltered) {
      if (!base[r.kategoriNilai]) base[r.kategoriNilai] = { name: r.kategoriNilai, Pria: 0, Wanita: 0 };
      base[r.kategoriNilai][r.gender as "Pria" | "Wanita"] += 1;
    }
    return KATEGORI.map((k) => base[k] || { name: k, Pria: 0, Wanita: 0 });
  }, [dataFiltered]);

  const dataByPendidikan = useMemo(() => {
    const base: Record<string, any> = {};
    for (const p of PENDIDIKAN) base[p] = { name: p };
    for (const r of dataFiltered) {
      if (!base[r.pendidikan]) base[r.pendidikan] = { name: r.pendidikan };
      for (const k of KATEGORI) if (!(k in base[r.pendidikan])) base[r.pendidikan][k] = 0;
      base[r.pendidikan][r.kategoriNilai] += 1;
    }
    return PENDIDIKAN.map((p) => ({
      name: p,
      ...KATEGORI.reduce((o, k) => ({ ...o, [k]: base[p]?.[k] || 0 }), {}),
    }));
  }, [dataFiltered]);

  const dataRekomendasi = useMemo(() => {
    const rekomList = uniq(dataFiltered.map((r) => r.rekomendasi));
    const instansiList = uniq(dataFiltered.map((r) => r.jenisInstansi));
    const rows: any[] = rekomList.map((rk) => ({ name: rk }));
    for (const row of rows) for (const inst of instansiList) row[inst] = 0;
    for (const r of dataFiltered) {
      const row = rows.find((x) => x.name === r.rekomendasi);
      if (row) row[r.jenisInstansi] += 1;
    }
    return { rows, instansiList };
  }, [dataFiltered]);

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-6">
      {/* ===== Judul Dashboard ===== */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Pemetaan</h1>
      </div>

      {/* ===== Filterisasi ===== */}
      <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
        <p className="text-sm text-gray-500 mb-4">Filterisasi untuk menyesuaikan grafik</p>
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Instansi</label>
            <select
              value={jenisInstansi}
              onChange={(e) => setJenisInstansi(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All</option>
              <option value="Pusat">Pusat</option>
              <option value="Daerah">Daerah</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Instansi</label>
            <select
              value={namaInstansi}
              onChange={(e) => setNamaInstansi(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500"
            >
              {namaInstansiOptions.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => { setJenisInstansi("All"); setNamaInstansi("All"); }}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg shadow-sm"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* ===== Layout 2–2–1 ===== */}
      <main className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Jabatan */}
        <ChartCard title="Distribusi Nilai Kompetensi" subtitle="Berdasarkan Jabatan">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataByJabatan} barSize={70} margin={{ top: 20, right: 20, left: 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10}} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 18 }} />
                {(KATEGORI as (keyof typeof warnaKategori)[]).map((k) => (
                  <Bar
                    key={k}
                    dataKey={k}
                    stackId="a"
                    fill={warnaKategori[k]}
                    radius={[2, 2, 0, 0]}
                  >
                    <LabelList dataKey={k} position="top" fontSize={18} />
                  </Bar>
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* 2. Usia */}
        <ChartCard title="Distribusi Nilai Kompetensi" subtitle="Berdasarkan Usia">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataByUsia} barSize={70} margin={{ top: 20, right: 20, left: 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 18 }} />
                {KATEGORI.map((k) => (
                  <Bar key={k} dataKey={k} stackId="a" fill={warnaKategori[k]} radius={[2, 2, 0, 0]}>
                    <LabelList dataKey={k} position="top" fontSize={18} />
                  </Bar>
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* 3. Gender */}
        <ChartCard title="Distribusi Nilai Kompetensi" subtitle="Berdasarkan Gender">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataGenderGrouped} barSize={70} margin={{ top: 20, right: 20, left: 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 18 }} />
                <Bar dataKey="Pria" fill={warnaGender.Pria} radius={[2, 2, 0, 0]}>
                  <LabelList dataKey="Pria" position="top" fontSize={16} />
                </Bar>
                <Bar dataKey="Wanita" fill={warnaGender.Wanita} radius={[2, 2, 0, 0]}>
                  <LabelList dataKey="Wanita" position="top" fontSize={16} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* 4. Pendidikan */}
        <ChartCard title="Distribusi Nilai Kompetensi" subtitle="Berdasarkan Pendidikan">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataByPendidikan} barSize={70} margin={{ top: 20, right: 20, left: 20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 18 }} />
                {KATEGORI.map((k) => (
                  <Bar key={k} dataKey={k} fill={warnaKategori[k]} radius={[2, 2, 0, 0]}>
                    <LabelList dataKey={k} position="top" fontSize={18} />
                  </Bar>
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* 5. Rekomendasi */}
        <div className="lg:col-span-2">
          <ChartCard title="Rekomendasi Pengembangan" subtitle="Berdasarkan Instansi">
            <div className="h-54">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataRekomendasi.rows} layout="vertical" barSize={125}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={150} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 18 }} />
                  {dataRekomendasi.instansiList.map((inst, i) => (
                    <Bar key={inst} dataKey={inst} fill={warnaInstansi[inst] || TONES[(i + 1) % TONES.length]} radius={[0, 3, 3, 0]}>
                      <LabelList dataKey={inst} position="right" fontSize={18} />
                    </Bar>
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </main>
    </div>
  );
}
