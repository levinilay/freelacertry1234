import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return NextResponse.json(
      {
        ok: false,
        error: "Missing env: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY",
      },
      { status: 500 }
    );
  }

  if (url.includes("your-project")) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "NEXT_PUBLIC_SUPABASE_URL is still the placeholder. Replace with your project URL from Supabase dashboard (e.g. https://YOUR_PROJECT_REF.supabase.co)",
      },
      { status: 500 }
    );
  }

  try {
    const supabase = createClient(url, anonKey);
    const { data, error } = await supabase.from("profiles").select("id").limit(1);
    if (error) {
      return NextResponse.json(
        { ok: false, error: `Supabase error: ${error.message}`, code: error.code },
        { status: 500 }
      );
    }
    return NextResponse.json({
      ok: true,
      message: "Supabase connected. Profiles table is reachable.",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { ok: false, error: `Connection failed: ${message}` },
      { status: 500 }
    );
  }
}
