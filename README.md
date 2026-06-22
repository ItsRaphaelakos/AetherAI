# AetherAI

Private, rule-based Node.js API for the Aether Client Discord bot. It uses no
OpenAI, Gemini, DeepSeek, Claude, or other paid AI provider.

## Features

- `GET /health` for Render and UptimeRobot monitoring
- Protected `POST /chat` endpoint
- Private API key through `x-aether-key`
- One-second anti-spam cooldown per Discord user
- Local JSON storage with no daily request limit
- Greek and English rule-based Aether Client answers

## Requirements

- Node.js 18 or newer
- npm

## Local setup

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` and configure:

```dotenv
AETHER_AI_KEY=replace-with-a-long-random-private-key
AETHER_DISCORD_INVITE=https://discord.gg/your-invite
PORT=3000
```

Never commit `.env`. It is excluded by both `.gitignore` and `.npmignore`.

Start the API:

```powershell
npm start
```

Run the safe PowerShell chat smoke test from another terminal:

```powershell
.\test-chat.ps1
```

The script reads `AETHER_AI_KEY` from the process environment first, then from
the local `.env`. It does not print the key.

Run automated tests:

```powershell
npm test
```

## API

### Health

```http
GET /health
```

Response:

```json
{
  "status": "online",
  "service": "Aether AI"
}
```

### Chat

```http
POST /chat
Content-Type: application/json
x-aether-key: your-private-key

{
  "userId": "discord-user-id",
  "message": "Πού μπορώ να κάνω download;"
}
```

Successful response:

```json
{
  "ok": true,
  "reply": "..."
}
```

## Render

Create a Render Web Service with:

- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `AETHER_AI_KEY`, `AETHER_DISCORD_INVITE`

Render supplies `PORT` automatically. Configure UptimeRobot to monitor:

```text
https://your-render-service.onrender.com/health
```

Render's free filesystem is temporary, so cooldown data may reset after a
restart or redeploy. This is acceptable for the one-second cooldown.

## Discord bot client

After publishing this repository at
`https://github.com/aether-bot/itsraphaelakosyt`:

```powershell
npm install aether-bot/itsraphaelakosyt
```

Usage:

```js
const { AetherAIClient } = require("@aether-bot/itsraphaelakosyt");

const aether = new AetherAIClient({
  baseUrl: process.env.AETHER_AI_URL,
  apiKey: process.env.AETHER_AI_KEY
});

const result = await aether.chat(discordUserId, userMessage);
console.log(result.reply);
```

Keep `AETHER_AI_URL` and `AETHER_AI_KEY` in the Discord bot's environment.
