import { NextResponse } from "next/server";
import { generateMoodboard } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { styles } = await req.json();
    const result = await generateMoodboard(styles);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
