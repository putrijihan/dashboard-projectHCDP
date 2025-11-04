"use client";
import React, { useState } from "react";
import * as XLSX from "xlsx";

export default function ExcelReader({ onDataLoaded }: { onDataLoaded: (data: any[]) => void }) {
  const [fileName, setFileName] = useState("");

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const workbook = XLSX.read(bstr, { type: "binary" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { defval: "" });
      onDataLoaded(data);
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="mb-6">
      <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} />
      {fileName && <p className="text-sm text-gray-500 mt-2">📁 File dimuat: {fileName}</p>}
    </div>
  );
}