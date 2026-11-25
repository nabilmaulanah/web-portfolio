import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { data: [], total: 0, page: 1, pageSize: 12, hasMore: false, message: "Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const supabase = await createClient();

    const q = (searchParams.get("q") ?? "").trim().slice(0, 100);
    const prodi = (searchParams.get("prodi") ?? "").trim();
    const angkatan = Number(searchParams.get("angkatan") ?? "");
    const skillFilter = (searchParams.get("skill") ?? "").trim();
    const sort = searchParams.get("sort") ?? "newest";
    const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
    const pageSize = Math.min(
      48,
      Math.max(1, Number(searchParams.get("limit") ?? 12) || 12)
    );

    let matchedUserIds: string[] | null = null;

    async function skillUserIds(term: string, field: "nama_skill" | "category") {
      const { data } = await supabase
        .from("skill")
        .select("user_id")
        .ilike(field, `%${term}%`)
        .limit(500);
      return Array.from(new Set((data ?? []).map((row) => row.user_id as string)));
    }

    if (q) {
      const ids = [
        ...(await skillUserIds(q, "nama_skill")),
        ...(await skillUserIds(q, "category")),
      ];
      matchedUserIds = Array.from(new Set(ids));
    }

    if (skillFilter) {
      const ids = await skillUserIds(skillFilter, "nama_skill");
      matchedUserIds = matchedUserIds
        ? matchedUserIds.filter((id) => ids.includes(id))
        : ids;
    }

    let query = supabase
      .from("user_pengguna")
      .select(
        "id,nama,nim,prodi,angkatan,visibility,created_at,profile(*),skill(id,nama_skill,category,level_skill)",
        { count: "exact" }
      )
      .eq("visibility", "Public");

    if (prodi) query = query.eq("prodi", prodi);
    if (angkatan) query = query.eq("angkatan", angkatan);

    if (q) {
      const safe = q.replace(/[,()%]/g, " ").trim();
      const parts = [
        `nama.ilike.%${safe}%`,
        `nim.ilike.%${safe}%`,
        `prodi.ilike.%${safe}%`,
      ];
      if (matchedUserIds && matchedUserIds.length > 0) {
        parts.push(`id.in.(${matchedUserIds.join(",")})`);
      }
      query = query.or(parts.join(","));
    } else if (matchedUserIds && matchedUserIds.length > 0) {
      query = query.in("id", matchedUserIds);
    } else if (matchedUserIds && matchedUserIds.length === 0) {
      return NextResponse.json({
        data: [],
        total: 0,
        page,
        pageSize,
        hasMore: false,
        filters: {},
      });
    }

    if (sort === "name_asc") query = query.order("nama", { ascending: true });
    else if (sort === "name_desc") query = query.order("nama", { ascending: false });
    else query = query.order("created_at", { ascending: false });

    const from = (page - 1) * pageSize;
    query = query.range(from, from + pageSize - 1);

    const { data, count, error } = await query;

    if (error) {
      console.error("PORTFOLIO SEARCH ERROR:", error);
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    const total = count ?? 0;

    // Daftar prodi & angkatan untuk filter (hanya user public)
    const { data: facetRows } = await supabase
      .from("user_pengguna")
      .select("prodi,angkatan")
      .eq("visibility", "Public")
      .limit(2000);

    const prodis = Array.from(
      new Set((facetRows ?? []).map((row) => row.prodi as string))
    ).sort();
    const angkatans = Array.from(
      new Set((facetRows ?? []).map((row) => row.angkatan as number))
    ).sort((a, b) => b - a);

    return NextResponse.json({
      data: data ?? [],
      total,
      page,
      pageSize,
      hasMore: from + (data?.length ?? 0) < total,
      filters: { prodis, angkatans },
    });
  } catch (error) {
    console.error("PORTFOLIO ERROR:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
