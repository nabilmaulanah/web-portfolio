import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

interface RegisterBody {
  nama?: string;
  nim?: string;
  prodi?: string;
  angkatan?: string | number;
  email?: string;
  password?: string;
}

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { message: "Supabase belum dikonfigurasi di server." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as RegisterBody;
    const nama = (body.nama ?? "").trim();
    const nim = (body.nim ?? "").trim();
    const prodi = (body.prodi ?? "").trim();
    const angkatan = Number(body.angkatan);
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!nama || !nim || !prodi || !angkatan || !email || !password) {
      return NextResponse.json(
        { message: "Semua field wajib diisi." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Format email tidak valid." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { message: "Password minimal 8 karakter." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nama, nim, prodi, angkatan },
        emailRedirectTo: `${siteUrl}/auth/callback?next=/dashboard`,
      },
    });

    if (error) {
      const message = /already|registered|exists/i.test(error.message)
        ? "Email sudah terdaftar."
        : error.message;
      return NextResponse.json({ message }, { status: 400 });
    }

    // Fallback: pastikan baris user_pengguna tersedia walaupun trigger
    // database belum dipasang.
    if (data.user && data.session) {
      const { data: existing } = await supabase
        .from("user_pengguna")
        .select("id")
        .eq("id", data.user.id)
        .maybeSingle();

      if (!existing) {
        const { error: insertError } = await supabase
          .from("user_pengguna")
          .insert({ id: data.user.id, nama, nim, prodi, angkatan, email });

        if (insertError) {
          return NextResponse.json(
            {
              message:
                "Akun dibuat tetapi profil gagal disimpan. Hubungi admin. " +
                insertError.message,
            },
            { status: 500 }
          );
        }
        await supabase.from("profile").insert({ user_id: data.user.id });
      }
    }

    return NextResponse.json(
      {
        message: data.session
          ? "Registrasi berhasil. Selamat datang!"
          : "Registrasi berhasil. Cek email untuk verifikasi.",
        requiresEmailConfirmation: !data.session,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
