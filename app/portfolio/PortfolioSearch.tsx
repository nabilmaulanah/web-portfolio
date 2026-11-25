"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Filter,
  Loader2,
  Search,
  SlidersHorizontal,
  UserRoundSearch,
  X,
} from "lucide-react";

interface SkillChip {
  id: string;
  nama_skill: string;
  category: string;
  level_skill: string | null;
}

interface PortfolioUser {
  id: string;
  nama: string;
  nim: string;
  prodi: string;
  angkatan: number;
  visibility: string;
  profile: { foto: string | null; bio: string | null } | null;
  skill: SkillChip[];
}

interface SearchResponse {
  data: PortfolioUser[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  filters?: { prodis?: string[]; angkatans?: number[] };
  message?: string;
}

const PAGE_SIZE = 12;

export default function PortfolioSearch() {
  const [q, setQ] = useState("");
  const [prodi, setProdi] = useState("");
  const [angkatan, setAngkatan] = useState("");
  const [sort, setSort] = useState("newest");
  const [items, setItems] = useState<PortfolioUser[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState<{ prodis: string[]; angkatans: number[] }>({
    prodis: [],
    angkatans: [],
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchPage = useCallback(
    async (targetPage: number, append: boolean) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set("q", q.trim());
        if (prodi) params.set("prodi", prodi);
        if (angkatan) params.set("angkatan", angkatan);
        if (sort) params.set("sort", sort);
        params.set("page", String(targetPage));
        params.set("limit", String(PAGE_SIZE));

        const res = await fetch(`/api/portfolio?${params.toString()}`);
        const data: SearchResponse = await res.json();
        if (!res.ok) throw new Error(data.message ?? "Gagal memuat data.");

        setItems((prev) => (append ? [...prev, ...data.data] : data.data));
        setTotal(data.total);
        setHasMore(data.hasMore);
        setPage(targetPage);
        if (data.filters) {
          setFilters({
            prodis: data.filters.prodis ?? [],
            angkatans: data.filters.angkatans ?? [],
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat data.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [q, prodi, angkatan, sort]
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchPage(1, false), 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [fetchPage]);

  const activeFilters = Boolean(prodi || angkatan || sort !== "newest");

  return (
    <div>
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-blue-800 to-blue-600 px-6 py-8 text-white sm:px-8">
          <h1 className="text-2xl font-bold sm:text-3xl">Jelajahi Mahasiswa</h1>
          <p className="mt-1 text-sm text-blue-100">
            Temukan talenta, portofolio, dan skill mahasiswa Paramadina.
          </p>
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-white p-1.5 shadow-lg">
            <Search size={18} className="ml-2 shrink-0 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama, NIM, prodi, atau skill..."
              className="w-full bg-transparent px-1 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
            {q && (
              <button
                onClick={() => setQ("")}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
                aria-label="Hapus pencarian"
              >
                <X size={16} />
              </button>
            )}
            <button
              onClick={() => setShowFilters((value) => !value)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${
                activeFilters ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <SlidersHorizontal size={14} /> Filter
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="grid gap-4 border-t border-slate-100 p-6 sm:grid-cols-3">
            <div>
              <label className="label">Program studi</label>
              <select className="input" value={prodi} onChange={(e) => setProdi(e.target.value)}>
                <option value="">Semua prodi</option>
                {filters.prodis.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Angkatan</label>
              <select className="input" value={angkatan} onChange={(e) => setAngkatan(e.target.value)}>
                <option value="">Semua angkatan</option>
                {filters.angkatans.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Urutkan</label>
              <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="newest">Terbaru</option>
                <option value="name_asc">Nama A-Z</option>
                <option value="name_desc">Nama Z-A</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {loading ? "Mencari..." : `${total} mahasiswa ditemukan`}
        </p>
        {activeFilters && (
          <button
            onClick={() => {
              setProdi("");
              setAngkatan("");
              setSort("newest");
            }}
            className="flex items-center gap-1 text-xs font-semibold text-blue-700"
          >
            <Filter size={12} /> Reset filter
          </button>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="mt-16 flex justify-center text-slate-400">
          <Loader2 className="animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <UserRoundSearch size={26} />
          </span>
          <h3 className="mt-4 font-semibold text-slate-900">Tidak ada hasil</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Coba kata kunci lain atau longgarkan filter pencarian Anda.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((person) => {
              const initials = person.nama
                .split(" ")
                .slice(0, 2)
                .map((part) => part[0])
                .join("")
                .toUpperCase();
              return (
                <Link
                  key={person.id}
                  href={`/portfolio/${person.id}`}
                  className="card card-hover group flex flex-col p-5"
                >
                  <div className="flex items-center gap-3">
                    {person.profile?.foto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={person.profile.foto}
                        alt={person.nama}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                        {initials || "?"}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-900 group-hover:text-blue-700">
                        {person.nama}
                      </h3>
                      <p className="truncate text-xs text-slate-500">
                        {person.prodi} · {person.angkatan}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-sm text-slate-500">
                    {person.profile?.bio || "Belum menulis bio."}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {person.skill.slice(0, 3).map((skill) => (
                      <span key={skill.id} className="badge-neutral">
                        {skill.nama_skill}
                      </span>
                    ))}
                    {person.skill.length > 3 && (
                      <span className="badge-neutral">+{person.skill.length - 3}</span>
                    )}
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                    Lihat portofolio <ArrowRight size={12} />
                  </span>
                </Link>
              );
            })}
          </div>

          {hasMore && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => fetchPage(page + 1, true)}
                disabled={loadingMore}
                className="btn-secondary"
              >
                {loadingMore ? <Loader2 size={16} className="animate-spin" /> : null}
                {loadingMore ? "Memuat..." : "Muat lebih banyak"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
