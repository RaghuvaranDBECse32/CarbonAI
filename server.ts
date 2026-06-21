import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

// Define a lazy helper to initialize Gemini to avoid startup crashes if key is absent
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
      throw new Error("GEMINI_API_KEY is not configured in the server environment. Please define it in your Secrets/Settings.");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

const app = express();
const PORT = 3000;

app.use(express.json());

// API route: Evaluate carbon footprint activity and log history
app.post("/api/evaluate-footprint", async (req, res) => {
  try {
    const { logs, profile } = req.body;

    if (!logs || !Array.isArray(logs) || logs.length === 0) {
      return res.status(400).json({
        error: "Invalid logs payload. An array of carbon logs is required.",
      });
    }

    const ai = getGeminiClient();
    const prompt = `
      You are an expert Sustainability and Carbon Footprint Analytics Specialist.
      You have been provided with the user's logged ecological activities. Here is their data:
      
      User Profile context: ${JSON.stringify(profile || {})}
      Historical carbon logs (last entries, where footprint is in kg CO2e):
      ${JSON.stringify(logs.slice(-10))}

      Based on this data list:
      1. Overall Sustainability Score (0 to 100): Evaluate their performance where 100 is net-zero/fully sustainable and 0 is heavy waste. Give a specific integer.
      2. Comprehensive summary: A short, engaging paragraph analyzing their trends and carbon hotspots.
      3. High-Impact Area: Identify the category with the highest excess emission ('transport', 'energy', 'food', or 'waste').
      4. Quick Wins: List 3 immediately actionable daily habits that would make the most immediate reduction.
      5. Long-term suggestions: List 3 systemic changes (e.g. appliances, commuting shift, composting) for a bigger drop.
      6. Immediate concrete next steps: List 3 bite-sized tasks they can complete today.

      Respond ONLY in a clean, parsable JSON format with the following exact keys (no markdown wrapping or explanation outside of JSON!):
      {
        "score": number,
        "summary": "string",
        "highImpactArea": "transport" | "energy" | "food" | "waste" | "none",
        "quickWins": ["string", "string", "string"],
        "longTermTips": ["string", "string", "string"],
        "nextSteps": ["string", "string", "string"]
      }
    `;

    // Modern @google/genai call following the gemini-api skill rules
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const resultText = response.text || "{}";
    const evaluatedConfig = JSON.parse(resultText);
    res.json(evaluatedConfig);

  } catch (error: any) {
    console.error("Footprint evaluation error:", error);
    res.status(500).json({
      error: "Could not evaluate footprint.",
      details: error.message || error,
      fallbackData: getFallbackEvaluation(req.body.logs)
    });
  }
});

// API route: Sustainability Coach chatbot
app.post("/api/coach-chat", async (req, res) => {
  try {
    const { messages, logs } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const ai = getGeminiClient();

    // Take the latest messages to build conversation history
    const contextLogs = logs && Array.isArray(logs) && logs.length > 0 
      ? `User's current footprint averages: ${JSON.stringify(logs[logs.length - 1].calculatedFootprint)} kg CO2e.`
      : "No carbon footprint logged yet.";

    const systemPrompt = `
      You are "GreenCoach", an enthusiastic, ultra-supportive, and highly knowledgeable AI Sustainability and Climate Action Advisor.
      Your goal is to help users track, understand, and reduce their daily carbon footprint.
      Keep your advice extremely realistic, practical, encouraging, and science-backed.
      Address the user warmly. Always keep suggestions concrete (e.g. "wash laundry in cold water instead of hot to save electric heating") rather than generic advice.

      Current User Carbon Context:
      ${contextLogs}

      Give highly readable responses. You can use standard Markdown for bullet points, bolding, and headings. Keep answers snappy and friendly!
    `;

    // Map message list to Gemini standard SDK structure
    const geminiMessages = [
      { role: "user", parts: [{ text: systemPrompt }] },
      ...messages.slice(-10).map((msg: any) => ({
        role: msg.sender === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      })),
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: geminiMessages,
    });

    res.json({
      reply: response.text || "I'm having trouble formulating a recommendation at the moment. Keep saving the planet though!",
    });

  } catch (error: any) {
    console.error("Coach chat error:", error);
    res.status(500).json({
      error: "Failed to connect to GreenCoach.",
      details: error.message || error,
      reply: `Hello! I'm operating in offline mode right now because my API key is not configured yet. Don't worry! You can still log your daily footprint and track your goals. Did you know that active transportation (walking or biking) has virtually zero carbon emissions and remains one of the best habits to build? Let me know how I can help!`
    });
  }
});

// Helper for fallback evaluation if API key is not active
function getFallbackEvaluation(logs: any[]) {
  const latestLog = logs && logs.length > 0 ? logs[logs.length - 1] : null;
  const transport = latestLog?.calculatedFootprint?.transport || 5;
  const energy = latestLog?.calculatedFootprint?.energy || 10;
  const food = latestLog?.calculatedFootprint?.food || 6;
  const waste = latestLog?.calculatedFootprint?.waste || 2;
  const total = transport + energy + food + waste;

  let highest: 'transport' | 'energy' | 'food' | 'waste' = 'energy';
  if (transport >= Math.max(energy, food, waste)) highest = 'transport';
  else if (food >= Math.max(transport, energy, waste)) highest = 'food';
  else if (waste >= Math.max(transport, energy, food)) highest = 'waste';

  return {
    score: Math.max(15, Math.min(95, Math.round(100 - (total * 1.5)))),
    summary: "This is an offline profile review. Based on your inputs, your weekly emissions are estimated at " + total.toFixed(1) + " kg CO2e. Your highest sector appears to be " + highest + ". Tracking is the first critical step toward lower emissions!",
    highImpactArea: highest,
    quickWins: [
      "Avoid single-occupancy car trips when possible; combine errands.",
      "Lower your home thermostat by 2°F to scale back heating emissions.",
      "Switch to a plant-based alternative block for lunch today."
    ],
    longTermTips: [
      "Switch entirely to energy-efficient LED light fixtures and clean appliances.",
      "Plan your next vehicle change to be plug-in electric or highly efficient hybrid.",
      "Set up a small-scale composting bin to reduce kitchen scraps ending up in garbage fills."
    ],
    nextSteps: [
      "Log your habits on the tracker to earn Eco-points.",
      "Pick a new sustainability challenge and join to start your transit streak.",
      "Complete a 5-minute audit of your unused running devices."
    ]
  };
}

// Vite and static files handler setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server loaded successfully on host 0.0.0.0 on port ${PORT}`);
  });
}

startServer();
