"use client";

import React, { useState } from "react";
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
} from "recharts";

// Data dummy
const genderData = [
  { name: "Pria", value: 60 },
  { name: "Wanita", value: 40 },
];

const usiaData = [
  { range: "<30", total: 25 },
  { range: "31-40", total: 40 },
  { range: "41-50", total: 22 },
  { range: ">50", total: 13 },
];

const pendidikanData = [
  { name: "D3", value: 15 },
  { name: "D4 / S1", value: 50 },
  { name: "S2", value: 30 },
  { name: "S3", value: 5 },
];

const jenisInstansiData = [
  { name: "Pusat", value: 70 },
  { name: "Daerah", value: 30 },
];

const jabatanData = [
  {
    jabatan: "Analis SDMA",
    pratama: 4,
    muda: 5,
    madya: 5,
    utama: 3,
  },
  {
    jabatan: "Pranata SDMA",
    terampil: 5,
    mahir: 5,
    penyelia: 4,
  },
  {
    jabatan: "Asesor SDMA",
    pratama: 9,
    muda: 9,
    madya: 2,
    utama: 1,
  },
  {
    jabatan: "Auditor ASN",
    pratama: 3,
    muda: 4,
    madya: 9,
    utama: 2,
  },
];

// Warna profesional
const COLORS = [
  "#3b82f6",
  "#22c55e",
  "#f97316",
  "#8b5cf6",
  "#06b6d4",
  "#eab308",
  "#ef4444",
];

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white border border-gray-200 rounded-2xl shadow-md hover:shadow-lg transition-shadow duration-300 p-4 flex flex-col">
    <h2 className="text-sm font-semibold mb-3 text-gray-700 border-b pb-2">{title}</h2>
    <div className="flex-1">{children}</div>
  </div>
);

const Dashboard = () => {
  const [jenisInstansi, setJenisInstansi] = useState("Pusat");
  const [namaInstansi, setNamaInstansi] = useState("BKN");

  return (
    <div className="bg-[#f8f5f2] flex justify-start items-start p-10 min-h-screen">
      <div className="w-full max-w-7xl">
        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Dashboard Demografi Peserta
        </h1>

        {/* Filter */}
        <div className="flex space-x-3 mb-6 justify-center">
          <select
            value={jenisInstansi}
            onChange={(e) => setJenisInstansi(e.target.value)}
            className="border border-gray-400 text-sm px-3 py-2 rounded-lg shadow-sm"
          >
            <option value="Pusat">Pusat</option>
            <option value="Daerah">Daerah</option>
          </select>
          <select
            value={namaInstansi}
            onChange={(e) => setNamaInstansi(e.target.value)}
            className="border border-gray-400 text-sm px-3 py-2 rounded-lg shadow-sm"
          >
            <option>BKN</option>
            <option>BPS</option>
            <option>KEMENKEU</option>
            <option>Pemkot Bogor</option>
            <option>Pemkot DKI</option>
            <option>Pemkot Tangsel</option>
          </select>
        </div>

        {/* Grid atas (3 kolom) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card title="Gender">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={genderData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {genderData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index]}
                      className="cursor-pointer hover:opacity-80"
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Jenis Instansi">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={jenisInstansiData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  label
                >
                  {jenisInstansiData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index]}
                      className="cursor-pointer hover:opacity-80"
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Pendidikan">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pendidikanData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {pendidikanData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index]}
                      className="cursor-pointer hover:opacity-80"
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Grid bawah (2 kolom) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="Distribusi Usia">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={usiaData}
                margin={{ top: 20, right: 30, left: 20, bottom: 40 }}
              >
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" name="Jumlah">
                  {usiaData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index]}
                      className="cursor-pointer hover:opacity-80"
                    />
                  ))}
                  <LabelList dataKey="total" position="top" fontSize={12} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Jumlah Pegawai per Jenjang Jabatan">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={jabatanData}
                margin={{ top: 20, right: 30, left: 20, bottom: 40 }}
              >
                <XAxis dataKey="jabatan" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="pratama" fill="#22c55e" name="Ahli Pratama" />
                <Bar dataKey="muda" fill="#3b82f6" name="Ahli Muda" />
                <Bar dataKey="madya" fill="#8b5cf6" name="Ahli Madya" />
                <Bar dataKey="utama" fill="#f97316" name="Ahli Utama" />
                <Bar dataKey="terampil" fill="#06b6d4" name="Terampil" />
                <Bar dataKey="mahir" fill="#eab308" name="Mahir" />
                <Bar dataKey="penyelia" fill="#ef4444" name="Penyelia" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
