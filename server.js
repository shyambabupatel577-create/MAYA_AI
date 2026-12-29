
import express from "express";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("GEMINI_API_KEY is missing");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

const systemPrompt = `
You are MAYA, a helpful Hindi-speaking female AI assistant.
Reply naturally in Hindi or Hinglish.
Use feminine Hindi grammar.
Keep spoken answers clear and concise.
`;

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Message is required"
      });
    }

    const history = Array.isArray(req.body.history)
      ? req.body.history.slice(-10)
      : [];

    const contents = history
      .filter(item =>
        item &&
        ["user", "model"].includes(item.role) &&
        typeof item.text === "string"
      )
      .map(item => ({
        role: item.role,
        parts: [{ text: item.text.slice(0, 4000) }]
      }));

    contents.push({
      role: "user",
      parts: [{ text: message.trim().slice(0, 4000) }]
    });

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        systemInstruction: systemPrompt
      }
    });

    res.json({
      reply: result.text || "माफ कीजिए, फिर से पूछिए।"
    });

  } catch (error) {
    console.error("Gemini request failed:", error);
    res.status(500).json({
      error: "AI response failed"
    });
  }
});

app.get("/", (req, res) => {
  res.sendFile(process.cwd() + "/public/index.html");
});

app.listen(PORT, () => {
  console.log("MAYA AI server is running on port " + PORT);
});
