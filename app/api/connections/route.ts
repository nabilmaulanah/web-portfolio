import { NextResponse } from "next/server";
import {
  currentUser,
  unauthorized,
  badRequest,
  serverError,
  isUuid,
} from "@/lib/api";

export const dynamic = "force-dynamic";

interface MiniUser {
  id: string;
  nama: string;
  prodi: string;
  angkatan: number;
  foto: string | null;
  bio: string | null;
}

export async function GET() {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  const me = ctx.user.id;

  const { data: rows, error } = await ctx.supabase
    .from("user_connections")
    .select("*")
    .or(`requester_id.eq.${me},receiver_id.eq.${me}`)
    .order("updated_at", { ascending: false });

  if (error) return serverError(error, "Gagal memuat koneksi.");

  const others = Array.from(
    new Set(
      (rows ?? []).map((row) =>
        row.requester_id === me ? row.receiver_id : row.requester_id
      )
    )
  );

  let userMap = new Map<string, MiniUser>();
  if (others.length > 0) {
    const { data: users } = await ctx.supabase
      .from("user_pengguna")
      .select("id,nama,prodi,angkatan,profile(foto,bio)")
      .in("id", others);

    userMap = new Map(
      (users ?? []).map((u) => {
        const profile = Array.isArray(u.profile) ? u.profile[0] : u.profile;
        return [
          u.id as string,
          {
            id: u.id as string,
            nama: u.nama as string,
            prodi: u.prodi as string,
            angkatan: u.angkatan as number,
            foto: (profile?.foto as string | null) ?? null,
            bio: (profile?.bio as string | null) ?? null,
          },
        ];
      })
    );
  }

  const mapped = (rows ?? []).map((row) => {
    const otherId = row.requester_id === me ? row.receiver_id : row.requester_id;
    return {
      ...row,
      direction: row.requester_id === me ? "outgoing" : "incoming",
      other: userMap.get(otherId) ?? {
        id: otherId,
        nama: "Mahasiswa",
        prodi: "-",
        angkatan: 0,
        foto: null,
        bio: null,
      },
    };
  });

  return NextResponse.json({
    connections: mapped.filter((row) => row.status === "accepted"),
    incoming: mapped.filter(
      (row) => row.status === "pending" && row.receiver_id === me
    ),
    outgoing: mapped.filter(
      (row) => row.status === "pending" && row.requester_id === me
    ),
    counts: {
      connections: mapped.filter((row) => row.status === "accepted").length,
      incoming: mapped.filter(
        (row) => row.status === "pending" && row.receiver_id === me
      ).length,
      outgoing: mapped.filter(
        (row) => row.status === "pending" && row.requester_id === me
      ).length,
    },
  });
}

export async function POST(req: Request) {
  const ctx = await currentUser();
  if (!ctx) return unauthorized();

  try {
    const body = await req.json();
    const receiverId = String(body.receiverId ?? body.receiver_id ?? "");
    if (!isUuid(receiverId)) return badRequest("Penerima tidak valid.");
    if (receiverId === ctx.user.id) {
      return badRequest("Tidak dapat mengirim permintaan ke diri sendiri.");
    }

    const { data, error } = await ctx.supabase.rpc("request_connection", {
      p_receiver: receiverId,
    });

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, connection: data });
  } catch (error) {
    return serverError(error, "Gagal mengirim permintaan koneksi.");
  }
}
