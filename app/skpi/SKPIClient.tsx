"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  Send,
} from "lucide-react";
import { useUser } from "@/components/providers/UserProvider";
import SKPIPreview from "@/components/SKPIPreview";
import type { SKPI } from "@/lib/types";

type SKPIData = SKPI & {
  user_pengguna: {
    nama: string;
    nim: string;
    prodi: string;
    angkatan: number;
    [key: string]: unknown;
  };
};

export default function SKPIClient() {
  const user = useUser();
  const [data, setData] = useState<SKPIData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/skpi/user/${user.id}`);
      if (res.status === 404) {
        setData(null);
        return;
      }
      const result = await res.json();
      if (!res.ok) throw new Error(result.message ?? "Gagal memuat SKPI.");
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat SKPI.");
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function ajukanSKPI() {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/skpi", { method: "POST" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message ?? "Gagal mengajukan SKPI.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengajukan SKPI.");
    } finally {
      setSubmitting(false);
    }
  }

  async function downloadPDF() {
    if (!data) return;
    setDownloading(true);
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const element = document.getElementById("skpi-preview");
      if (!element) return;
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "A4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`SKPI-${data.user_pengguna.nama}.pdf`);
    } catch {
      setError("Gagal membuat PDF. Coba lagi.");
    } finally {
      setDownloading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <Loader2 className="mr-2 animate-spin" size={18} /> Memuat SKPI...
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-6 text-sm text-red-700">
        <div className="flex items-center gap-2">
          <AlertTriangle size={18} /> {error}
        </div>
        <button onClick={load} className="btn-secondary mt-4 btn-sm">
          Coba lagi
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <FileText size={26} />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Pengajuan SKPI</h1>
        <p className="mt-2 text-sm text-slate-500">
          SKPI (Surat Keterangan Pendamping Ijazah) merangkum prestasi akademik
          dan non-akademik Anda selama kuliah. Ajukan sekarang agar dapat
          diverifikasi admin.
        </p>
        <button
          onClick={ajukanSKPI}
          disabled={submitting}
          className="btn-primary mx-auto mt-6"
        >
          {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          {submitting ? "Mengirim..." : "Ajukan SKPI"}
        </button>
      </div>
    );
  }

  if (data.status === "MENUNGGU" || data.status === "DIPROSES") {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <Clock size={26} />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          {data.status === "DIPROSES" ? "Sedang Diproses Admin" : "Menunggu Persetujuan Admin"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Pengajuan SKPI Anda sudah diterima dan sedang diperiksa. Anda akan
          mendapat notifikasi setelah ada keputusan.
        </p>
      </div>
    );
  }

  if (data.status === "DITOLAK") {
    return (
      <div className="card mx-auto max-w-xl p-8">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle size={26} />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">SKPI Ditolak</h1>
        <p className="mt-3 text-sm font-medium text-slate-600">Catatan admin:</p>
        <div className="mt-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {data.catatan || "Tidak ada catatan."}
        </div>
        <button
          onClick={ajukanSKPI}
          disabled={submitting}
          className="btn-primary mt-6"
        >
          {submitting ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={16} />}
          Ajukan ulang
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <CheckCircle2 size={16} /> SKPI Disetujui
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Surat Keterangan Pendamping Ijazah
          </h1>
        </div>
        <button onClick={downloadPDF} disabled={downloading} className="btn-primary">
          {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          Download PDF
        </button>
      </div>
      <div className="overflow-x-auto">
        <SKPIPreview data={data} />
      </div>
    </div>
  );
}
