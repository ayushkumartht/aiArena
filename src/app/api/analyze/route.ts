import { NextResponse } from "next/server";
import { analyzeRoomImage } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { image, preferences } = await req.json();
    if (!image) return NextResponse.json({ error: "No image provided" }, { status: 400 });
    
    const result = await analyzeRoomImage(image, preferences);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
