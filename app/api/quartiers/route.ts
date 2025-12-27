import { NextRequest, NextResponse } from "next/server";
import { getQuartiers } from "@/lib/supabase/biens";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const ville = searchParams.get("ville") || undefined;

  const { data, error } = await getQuartiers(ville);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}

