import { NextResponse } from "next/server";
import { chatWithARIA } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { messages, imageBase64 } = await req.json();
    
    // Note: To support streaming properly in Gemini, we'd use generateContentStream.
    // For this implementation, we'll return a ReadableStream that sends the full text.
    const responseText = await chatWithARIA(messages, imageBase64);
    
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(responseText));
        controller.close();
      },
    });

    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
