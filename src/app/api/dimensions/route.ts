import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyBidN96wq3ms6_GzbRSH9ReUMK_67Nw5yE";
const genAI = new GoogleGenerativeAI(API_KEY);

export async function POST(req: Request) {
  try {
    const { length, width, height, unit } = await req.json();
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const prompt = `
      Calculate ideal furniture dimensions for a room: ${length}x${width}x${height} ${unit}.
      
      Return a JSON object with:
      {
        "sofa": { "recommended": "size", "min": "size", "max": "size", "reasoning": "text" },
        "rug": { "recommended": "size", "min": "size", "max": "size", "reasoning": "text" },
        "diningTable": { "recommended": "size", "min": "size", "max": "size", "reasoning": "text" },
        "bed": { "recommended": "size", "min": "size", "max": "size", "reasoning": "text" },
        "wardrobe": { "recommended": "size", "min": "size", "max": "size", "reasoning": "text" },
        "coffeeTable": { "recommended": "size", "min": "size", "max": "size", "reasoning": "text" }
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    return NextResponse.json(JSON.parse(text.replace(/```json|```/g, "")));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
