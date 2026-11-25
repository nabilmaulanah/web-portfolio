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
    const { email } = (await req.json()) as { email?: string };
    if (!email) {
      return NextResponse.json(
        { message: "Email wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo: `${siteUrl}/auth/callback?next=/reset-password` }
    );

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }

    // Tidak mengungkap apakah email terdaftar atau tidak.
    return NextResponse.json({
      success: true,
      message:
        "Jika email terdaftar, link reset password telah dikirim. Periksa inbox Anda.",
    });
  } catch (error) {
    console.error("FORGOT PASSWORD ERROR:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
