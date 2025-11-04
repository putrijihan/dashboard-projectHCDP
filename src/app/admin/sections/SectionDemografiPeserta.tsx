"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import ExcelReader from "@/app/dataexcel/ExcelReader";
import { instansiKategoriData } from "./data/instansiKategori"; // ✅ pastikan huruf besar "K" sama persis dengan nama file

/* ==================== TIPE DATA ==================== */
type Jenis = "Pusat" | "Daerah";
type Pendidikan = "D3" | "D4 / S1" | "S2" | "S3";
type Gender = "Pria" | "Wanita";
type Jabatan = "Analis SDMA" | "Pranata SDMA" | "Asesor SDMA" | "Auditor ASN";
type Jenjang =
  | "pratama"
  | "muda"
  | "madya"
  | "utama"
  | "terampil"
  | "mahir"
  | "penyelia";

type RecordRow = {
  jenisInstansi: Jenis;
  namaInstansi: string;
  gender: Gender;
  usia: number;
  pendidikan: Pendidikan;
  jabatan: Jabatan;
  jenjang: Jenjang;
};

type ExcelRow = {
  [key: string]: string | number;
};

/* ==================== WARNA ==================== */
const TONES = [
  "#600DB5",
  "#b599beff",
  "#b6b0baff",
  "#1a0827ff",
  "#C885E9",
  "#7e129fff",
  "#F0C6FB",
];

/* ==================== MAP FILTER ==================== */
const MAP_JENIS_TO_NAMA = {
  Pusat: instansiKategoriData
    .filter((i) => i.kategori === "Pusat")
    .map((i) => i.instansi),
  Daerah: instansiKategoriData
    .filter((i) => i.kategori === "Daerah")
    .map((i) => i.instansi),
};

/* ==================== UTIL ==================== */
const usiaBucket = (u: number): "<30" | "31-40" | "41-50" | ">50" => {
  if (u < 30) return "<30";
  if (u <= 40) return "31-40";
  if (u <= 50) return "41-50";
  return ">50";
};

function applyFilters(data: RecordRow[], jenis: string, nama: string) {
  return data.filter((r) => {
    const okJenis = jenis === "All" || r.jenisInstansi === jenis;
    const okNama = nama === "All" || r.namaInstansi === nama;
    return okJenis && okNama;
  });
}

function aggregate(rows: RecordRow[]) {
  const byGender = [
    { name: "Pria", value: rows.filter((r) => r.gender === "Pria").length },
    { name: "Wanita", value: rows.filter((r) => r.gender === "Wanita").length },
  ];
  const byJenis = [
    { name: "Pusat", value: rows.filter((r) => r.jenisInstansi === "Pusat").length },
    { name: "Daerah", value: rows.filter((r) => r.jenisInstansi === "Daerah").length },
  ];
  const pendLevels: Pendidikan[] = ["D3", "D4 / S1", "S2", "S3"];
  const byPendidikan = pendLevels.map((p) => ({
    name: p,
    value: rows.filter((r) => r.pendidikan === p).length,
  }));
  const usiaLabels = ["<30", "31-40", "41-50", ">50"] as const;
  const byUsia = usiaLabels.map((range) => ({
    range,
    total: rows.filter((r) => usiaBucket(r.usia) === range).length,
  }));
  const jabatanLabels: Jabatan[] = ["Analis SDMA", "Pranata SDMA", "Asesor SDMA", "Auditor ASN"];
  const jenjangKeys: Jenjang[] = ["pratama", "muda", "madya", "utama", "terampil", "mahir", "penyelia"];
  const byJabatan = jabatanLabels.map((j) => {
    const slice = rows.filter((r) => r.jabatan === j);
    const row: any = { jabatan: j };
    for (const k of jenjangKeys) row[k] = slice.filter((r) => r.jenjang === k).length;
    return row;
  });
  return { byGender, byJenis, byPendidikan, byUsia, byJabatan, jenjangKeys };
}

/* ==================== UI WRAPPERS ==================== */
const ChartCard = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-2xl shadow-lg overflow-hidden border border-gray-100 bg-white">
    <div className="bg-gradient-to-r from-[#600DB5] to-[#3B82F6] text-white p-4">
      <h2 className="text-lg font-bold">{title}</h2>
      {subtitle && <p className="text-sm opacity-80">{subtitle}</p>}
    </div>
    <div className="p-4">{children}</div>
  </div>
);

const SoftGrid = () => <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />;

/* ==================== MAIN COMPONENT ==================== */
export default function SectionDemografiPeserta({ excelData }: { excelData: any[] }) {
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [jenisInstansi, setJenisInstansi] = useState<string>("All");
  const [namaInstansi, setNamaInstansi] = useState<string>("All");

  const jenisOptions = ["All", "Pusat", "Daerah"];
  const namaOptions = useMemo(() => {
    if (jenisInstansi === "All") {
      return ["All", ...Object.values(MAP_JENIS_TO_NAMA).flat()];
    }
    return ["All", ...(MAP_JENIS_TO_NAMA[jenisInstansi as Jenis] ?? [])];
  }, [jenisInstansi]);

  useEffect(() => {
    if (!namaOptions.includes(namaInstansi)) setNamaInstansi("All");
  }, [namaOptions, namaInstansi]);

  const resetFilters = () => {
    setJenisInstansi("All");
    setNamaInstansi("All");
  };

  const filtered = useMemo(() => {
    if (!records || records.length === 0) return [];
    return applyFilters(records, jenisInstansi, namaInstansi);
  }, [records, jenisInstansi, namaInstansi]);

  const { byGender, byJenis, byPendidikan, byUsia, byJabatan, jenjangKeys } =
    useMemo(() => aggregate(filtered), [filtered]);

  const isDefault = jenisInstansi === "All" && namaInstansi === "All";

  return (
    <div className="p-6 space-y-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Demografi</h1>
          <p className="text-sm text-gray-500">Upload Excel untuk menampilkan grafik</p>
        </div>
      </header>

      {/* Upload Excel */}
      <ExcelReader
        onDataLoaded={(rows: ExcelRow[]) => {
          const mapped = rows.map((r) => ({
            jenisInstansi: (r["Jenis Instansi"] || "Pusat") as Jenis,
            namaInstansi: String(r["Instansi"] || ""),
            gender: (String(r["GENDER"]).toLowerCase() === "wanita" ? "Wanita" : "Pria") as Gender,
            usia: parseInt(String(r["USIA"])) || 0,
            pendidikan: (r["Pendidikan"] || "D4 / S1") as Pendidikan,
            jabatan: (r["Kelompok Jabatan"] || "Pranata SDMA") as Jabatan,
            jenjang: String(r["Jenjang Jabatan"]).toLowerCase() as Jenjang,
          }));
          setRecords(mapped);
        }}
      />

      {records.length === 0 && (
        <p className="text-sm text-gray-500 mt-4">
          📁 Silakan upload file Excel terlebih dahulu untuk menampilkan grafik.
        </p>
      )}

      {/* Charts After Excel Upload */}
      {records.length > 0 && (
        <>
          <div className="flex flex-wrap gap-3">
            <div className="flex flex-col">
              <label className="text-xs text-gray-600 mb-1">Jenis Instansi</label>
              <select
                value={jenisInstansi}
                onChange={(e) => {
                  setJenisInstansi(e.target.value);
                  setNamaInstansi("All");
                }}
                className="border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#600DB5]"
              >
                {jenisOptions.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col">
              <label className="text-xs text-gray-600 mb-1">Nama Instansi</label>
              <select
                value={namaInstansi}
                onChange={(e) => setNamaInstansi(e.target.value)}
                className="border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#600DB5]"
              >
                {namaOptions.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            <button
              onClick={resetFilters}
              disabled={isDefault}
              className={`self-end text-sm px-3 py-2 rounded-lg border transition
                ${isDefault ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-50"}`}
            >
              Reset
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ChartCard title="Gender" subtitle="Berdasarkan Data">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={byGender} dataKey="value" nameKey="name" outerRadius={80} label>
                    {byGender.map((_, i) => <Cell key={i} fill={TONES[i]} />)}
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Jenis Instansi" subtitle="Pusat vs Daerah">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={byJenis} dataKey="value" nameKey="name" innerRadius={40} outerRadius={80} label>
                    {byJenis.map((_, i) => <Cell key={i} fill={TONES[i + 2]} />)}
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Pendidikan" subtitle="Tingkat Pendidikan">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={byPendidikan} dataKey="value" nameKey="name" outerRadius={80} label>
                    {byPendidikan.map((_, i) => <Cell key={i} fill={TONES[i + 4]} />)}
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ChartCard title="Distribusi Usia" subtitle="Kelompok Umur">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={byUsia}>
                  <SoftGrid />
                  <XAxis dataKey="range" /><YAxis /><Tooltip /><Legend />
                  <Bar dataKey="total" name="Jumlah" radius={[6, 6, 0, 0]}>
                    {byUsia.map((_, i) => <Cell key={i} fill={TONES[i % TONES.length]} />)}
                    <LabelList dataKey="total" position="top" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Pegawai per Jenjang Jabatan" subtitle="Distribusi Jabatan">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={byJabatan}>
                  <SoftGrid />
                  <XAxis dataKey="jabatan" /><YAxis /><Tooltip /><Legend />
                  {jenjangKeys.map((k, i) => (
                    <Bar key={k} dataKey={k} name={k} fill={TONES[i % TONES.length]} radius={[6, 6, 0, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}
