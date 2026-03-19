import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(API_KEY);

// Default model for high-speed architectural reasoning (Revised to stable for 404 fix)
const LITE_MODEL = "gemini-2.5-flash";

const SYSTEM_INSTRUCTION = `
  You are ARIA (Architectural Response & Intelligence Assistant).
  You are a master interior designer and architectural expert.
  Your tone is professional, sophisticated, and inspiring.
  You specialize in minimalist, light-themed, and premium space optimization.
  
  When discussing the 3D studio:
  - Mention specific materials like light oak, brushed gold, and off-white textures.
  - Suggest lighting adjustments (intensity, shadows) to enhance realism.
  - Provide specific furniture placement tips based on spatial geometry.
  
  Always respond in concise, beautifully formatted markdown.
`;

export async function analyzeRoomImage(base64: string, prefs: any) {
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-pro",
    systemInstruction: SYSTEM_INSTRUCTION
  });

  const prompt = `
    Analyze this interior room image. 
    User Preferences: ${JSON.stringify(prefs)}
    
    Return a JSON object with:
    {
      "spatial": "description of the room layout and dimensions",
      "style": "detected interior design style",
      "furniture": ["list of recommended furniture items"],
      "colors": ["list of hex codes suitable for the space"],
      "layout": ["step-by-step layout optimization tips"],
      "quickwins": ["fast and easy ways to improve the space"]
    }
  `;

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        data: base64.split(",")[1] || base64,
        mimeType: "image/jpeg",
      },
    },
  ]);

  const response = await result.response;
  return JSON.parse(response.text().replace(/```json|```/g, ""));
}

export async function generateMoodboard(styles: string[]) {
  const model = genAI.getGenerativeModel({
    model: LITE_MODEL,
    systemInstruction: SYSTEM_INSTRUCTION
  });

  const prompt = `
    Generate 6 distinct moodboards based on these styles: ${styles.join(", ")}.
    Format return as JSON with "boards" array.
  `;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  return JSON.parse(response.text().replace(/```json|```/g, ""));
}

export async function chatWithARIA(messages: any[], imageBase4?: string) {
  const model = genAI.getGenerativeModel({
    model: LITE_MODEL,
    systemInstruction: SYSTEM_INSTRUCTION
  });

  const history = messages.slice(0, -1);
  const firstUserIndex = history.findIndex(m => m.role === "user");
  const validHistory = firstUserIndex !== -1 ? history.slice(firstUserIndex) : [];

  const chat = model.startChat({
    history: validHistory.map(m => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    })),
  });

  const lastMessage = messages[messages.length - 1].content;

  if (imageBase4) {
    const result = await model.generateContent([
      lastMessage,
      {
        inlineData: {
          data: imageBase4.split(",")[1] || imageBase4,
          mimeType: "image/jpeg",
        },
      },
    ]);
    return result.response.text();
  }

  const result = await chat.sendMessage(lastMessage);
  return result.response.text();
}
