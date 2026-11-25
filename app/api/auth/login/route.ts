import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { message: "Supabase belum dikonfigurasi di server." },
      { status: 503 }
    );
  }

  try {
    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email dan password wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) {
      const message = /invalid login credentials/i.test(error.message)
        ? "Email atau password salah."
        : /email not confirmed/i.test(error.message)
          ? "Email belum diverifikasi. Cek inbox Anda."
          : error.message;
      return NextResponse.json({ message }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      message: "Login berhasil.",
      user: { id: data.user.id, email: data.user.email },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
