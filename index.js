const express = require("express");
const dotenv = require("dotenv");

const { getAetherReply } = require("./src/aetherBrain");
const { requireAetherKey } = require("./src/security");
const { checkAndSetCooldown } = require("./src/storage");

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));

app.get("/health", (_request, response) => {
  response.json({
    status: "online",
    service: "Aether AI"
  });
});

app.post("/chat", requireAetherKey, (request, response) => {
  const { userId, message } = request.body ?? {};

  if (
    typeof userId !== "string" ||
    userId.trim().length === 0 ||
    typeof message !== "string" ||
    message.trim().length === 0
  ) {
    return response.status(400).json({
      ok: false,
      error: "userId and message are required."
    });
  }

  if (userId.length > 100 || message.length > 2000) {
    return response.status(400).json({
      ok: false,
      error: "userId or message is too long."
    });
  }

  const cooldown = checkAndSetCooldown(userId.trim());

  if (!cooldown.allowed) {
    return response.status(429).json({
      ok: false,
      error: "Please wait 1 second before asking again."
    });
  }

  const reply = getAetherReply(message, {
    discordInvite: process.env.AETHER_DISCORD_INVITE
  });

  return response.json({
    ok: true,
    reply
  });
});

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return response.status(400).json({
      ok: false,
      error: "Invalid JSON body."
    });
  }

  console.error("Aether AI request error:", error);

  return response.status(500).json({
    ok: false,
    error: "Internal server error."
  });
});

if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Aether AI is online on port ${PORT}.`);
  });
}

module.exports = app;
