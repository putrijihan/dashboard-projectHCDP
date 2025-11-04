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

/* 🎨 WARNA */
const TONES = [
  "#600DB5", "#9f45bdff", "#b6b0baff",
  "#1a0827ff", "#C885E9", "#2a0a34ff", "#F0C6FB",
];

/* 🔧 KONFIG */
const KATEGORI = ["Optimal", "Cukup Optimal", "Kurang Optimal"];
const JABATAN = ["Analis SDMA", "Pranata SDMA", "Asesor SDMA", "Auditor ASN"];
const USIA_BUCKETS = ["<=30", "31-40", "41-50", ">50"];
const PENDIDIKAN = ["D3", "D4 / S1", "S2", "S3"];

const warnaKategori: Record<string, string> = {
  Optimal: TONES[0],
  "Cukup Optimal": TONES[1],
  "Kurang Optimal": TONES[2],
};

const warnaGender: Record<string, string> = {
  Pria: TONES[5],
  Wanita: TONES[6],
};

const warnaInstansi: Record<string, string> = {
  Pusat: TONES[0],
  Daerah: TONES[4],
};

/* 🧠 UTIL */
function toUsiaBucket(usia: number): string {
  if (usia <= 30) return "<=30";
  if (usia <= 40) return "31-40";
  if (usia <= 50) return "41-50";
  return ">50";
}

function uniq<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

function applyFilters(data: any[], jenisInstansi: string, namaInstansi: string) {
  return data.filter((r) => {
    const okJenis = jenisInstansi === "All" || r.jenisInstansi === jenisInstansi;
    const okNama = namaInstansi === "All" || r.namaInstansi === namaInstansi;
    return okJenis && okNama;
  });
}

/* 🔁 countBy didefinisikan ulang biar gak error TS */
function countBy(rows: any[], keyFn: (r: any) => string, groupKeys: string[]) {
  const base: Record<string, number> = {};
  for (const g of groupKeys) base[g] = 0;

  const map: Record<string, Record<string, number>> = {};
  for (const r of rows) {
    const key = keyFn(r);
    if (!map[key]) map[key] = { ...base };
    const kategori = r.kategoriNilai || "-";
    if (map[key][kategori] !== undefined) map[key][kategori]++;
  }
  return Object.entries(map).map(([name, vals]) => ({ name, ...vals }));
}

/* 🧩 WRAPPER */
const ChartCard = ({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) => (
  <div className="rounded-2xl shadow-lg overflow-hidden border border-gray-100 bg-white">
    <div className="bg-gradient-to-r from-[#600DB5] to-[#3B82F6] text-white p-4">
      <h2 className="text-lg font-bold">{title}</h2>
      {subtitle && <p className="text-sm opacity-80">{subtitle}</p>}
    </div>
    <div className="p-4">{children}</div>
  </div>
);

/* 🧭 MAIN COMPONENT */
export default function SectionHasilPemetaan({ excelData }: { excelData: any[] }) {
  const records =
    excelData && excelData.length > 0
      ? excelData.map((row) => ({
          jenisInstansi: row["Jenis Instansi"] || row["Instansi"] || "-",
          namaInstansi: row["Nama Instansi"] || "-",
          jenisJabatan: row["Jenis Jabatan"] || row["Jabatan"] || "-",
          usia: Number(row["Usia"] || 0),
          gender: row["Gender"] || row["GENDER"] || "-",
          kategoriNilai: row["Kategori Nilai"] || row["Status"] || "-",
          pendidikan: row["Pendidikan"] || "-",
          rekomendasi: row["Rekomendasi"] || row["REKOMENDASI GAP"] || "-",
        }))
      : [];

  const [jenisInstansi, setJenisInstansi] = useState("All");
  const [namaInstansi, setNamaInstansi] = useState("All");

  const namaInstansiOptions = useMemo(() => {
    const scoped = jenisInstansi === "All" ? records : records.filter((r) => r.jenisInstansi === jenisInstansi);
    return ["All", ...uniq(scoped.map((r) => r.namaInstansi))];
  }, [jenisInstansi, records]);

  const dataFiltered = useMemo(
    () => applyFilters(records, jenisInstansi, namaInstansi),
    [jenisInstansi, namaInstansi, records]
  );

  const dataByJabatan = useMemo(
    () =>
      countBy(dataFiltered, (r) => r.jenisJabatan, KATEGORI).sort(
        (a, b) => JABATAN.indexOf(a.name) - JABATAN.indexOf(b.name)
      ),
    [dataFiltered]
  );

  const dataByUsia = useMemo(
    () =>
      countBy(
        dataFiltered.map((r) => ({ ...r, usiaBucket: toUsiaBucket(r.usia) })),
        (r) => r.usiaBucket,
        KATEGORI
      ).sort((a, b) => USIA_BUCKETS.indexOf(a.name) - USIA_BUCKETS.indexOf(b.name)),
    [dataFiltered]
  );

  const dataGenderGrouped = useMemo(() => {
    const base: Record<string, { name: string; Pria: number; Wanita: number }> = {};
    for (const r of dataFiltered) {
      if (!base[r.kategoriNilai]) base[r.kategoriNilai] = { name: r.kategoriNilai, Pria: 0, Wanita: 0 };
      if (r.gender === "Pria") base[r.kategoriNilai].Pria++;
      else if (r.gender === "Wanita") base[r.kategoriNilai].Wanita++;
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
    for (const row of rows) for (const inst of instansiList) (row as any)[inst] = 0;
    for (const r of dataFiltered) {
      const row = rows.find((x) => x.name === r.rekomendasi);
      if (row) (row as any)[r.jenisInstansi] += 1;
    }
    return { rows, instansiList };
  }, [dataFiltered]);

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard Pemetaan</h1>

      {/* FILTER */}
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

      {/* CHARTS */}
      <main className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1️⃣ Jabatan */}
        <ChartCard title="Distribusi Nilai Kompetensi" subtitle="Berdasarkan Jabatan">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dataByJabatan}>
              <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              {KATEGORI.map((k) => (
                <Bar key={k} dataKey={k} stackId="a" fill={warnaKategori[k]}>
                  <LabelList dataKey={k} position="top" />
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 2️⃣ Usia */}
        <ChartCard title="Distribusi Nilai Kompetensi" subtitle="Berdasarkan Usia">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dataByUsia}>
              <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              {KATEGORI.map((k) => (
                <Bar key={k} dataKey={k} stackId="a" fill={warnaKategori[k]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 3️⃣ Gender */}
        <ChartCard title="Distribusi Nilai Kompetensi" subtitle="Berdasarkan Gender">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dataGenderGrouped}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Pria" fill={warnaGender.Pria} />
              <Bar dataKey="Wanita" fill={warnaGender.Wanita} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 4️⃣ Pendidikan */}
        <ChartCard title="Distribusi Nilai Kompetensi" subtitle="Berdasarkan Pendidikan">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dataByPendidikan}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              {KATEGORI.map((k) => (
                <Bar key={k} dataKey={k} fill={warnaKategori[k]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 5️⃣ Rekomendasi */}
        <div className="lg:col-span-2">
          <ChartCard title="Rekomendasi Pengembangan" subtitle="Berdasarkan Instansi">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dataRekomendasi.rows} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={150} />
                <Tooltip />
                <Legend />
                {dataRekomendasi.instansiList.map((inst, i) => (
                  <Bar
                    key={inst}
                    dataKey={inst}
                    fill={warnaInstansi[inst] || TONES[i % TONES.length]}
                    radius={[0, 3, 3, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </main>
    </div>
  );
}
