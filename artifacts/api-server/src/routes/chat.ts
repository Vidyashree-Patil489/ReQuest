import { Router } from "express";
import Anthropic from "@anthropic-ai/sdk";

const chatRouter = Router();

chatRouter.post("/chat", async (req, res) => {
  const { messages } = req.body as {
    messages: Array<{ role: "user" | "assistant"; content: string }>;
  };

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "messages array required" });
    return;
  }

  const apiKey = process.env.VITE_ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "VITE_ANTHROPIC_API_KEY not configured" });
    return;
  }

  try {
    const anthropic = new Anthropic({ apiKey });

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 200,
      system: "You are Guardian Owl helping children understand rights. Simple language, under 3 sentences, start with Hoot!",
      messages,
    });

    res.json({ reply: response.content[0].text });
  } catch (err) {
    req.log.error({ err }, "Chat error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default chatRouter;
