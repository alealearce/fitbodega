import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkReview } from "@/lib/reviews";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const input = await req.json().catch(() => ({}));
    const check = checkReview(input, user?.id);
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: check.status });
    }

    const { error } = await supabase.from("reviews").insert(check.row);
    if (error) throw error;

    return NextResponse.json({ message: "Thank you! Your review will appear once approved." });
  } catch (err) {
    console.error("Review submit error:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
