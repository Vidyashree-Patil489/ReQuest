import { Router } from "express";
import Anthropic from "@anthropic-ai/sdk";

const chatRouter = Router();

function getAnthropicClient() {
  const baseURL = process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL;
  const apiKey = process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY ?? process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new Error("No Anthropic API key configured");
  }

  return new Anthropic({
    apiKey,
    ...(baseURL ? { baseURL } : {}),
  });
}

chatRouter.post("/chat", async (req, res) => {
  const { messages } = req.body as {
    messages: Array<{ role: "user" | "assistant"; content: string }>;
  };

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "messages array required" });
    return;
  }

  try {
    const anthropic = getAnthropicClient();

    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 256,
      system:
        "You are Wise Owl, a friendly AI assistant in the RightQuest children's rights learning app. You help children aged 8-16 understand their rights in simple, encouraging language. Keep responses short (2-3 sentences max). Use emojis occasionally. Topics: education rights, health rights, identity rights, safety rights, Indian Constitution, UNCRC.",
      messages,
    });

    const text =
      response.content.find((c) => c.type === "text")?.text ?? "";
    res.json({ reply: text });
  } catch (err) {
    req.log.error({ err }, "Chat error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default chatRouter;
