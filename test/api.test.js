const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { after, before, test } = require("node:test");

process.env.AETHER_AI_KEY = "test-private-key";
process.env.AETHER_DISCORD_INVITE = "https://discord.gg/aether-test";
process.env.AETHER_COOLDOWN_FILE = path.join(
  os.tmpdir(),
  `aetherai-cooldowns-${process.pid}.json`
);

const app = require("../index");

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });

  fs.rmSync(process.env.AETHER_COOLDOWN_FILE, { force: true });
  fs.rmSync(`${process.env.AETHER_COOLDOWN_FILE}.tmp`, { force: true });
});

test("GET /health reports that Aether AI is online", async () => {
  const response = await fetch(`${baseUrl}/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: "online",
    service: "Aether AI"
  });
});

test("POST /chat rejects requests without the private key", async () => {
  const response = await fetch(`${baseUrl}/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      userId: "unauthorized-user",
      message: "download"
    })
  });

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), {
    ok: false,
    error: "Unauthorized."
  });
});

test("POST /chat returns the rule-based download answer", async () => {
  const response = await fetch(`${baseUrl}/chat`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-aether-key": "test-private-key"
    },
    body: JSON.stringify({
      userId: "download-user",
      message: "Πού μπορώ να κατεβάσω το client;"
    })
  });

  assert.equal(response.status, 200);

  const body = await response.json();
  assert.equal(body.ok, true);
  assert.match(body.reply, /δεν έχει public release ακόμα/);
});

test("POST /chat applies the one-second per-user cooldown", async () => {
  const headers = {
    "content-type": "application/json",
    "x-aether-key": "test-private-key"
  };
  const body = JSON.stringify({
    userId: "cooldown-user",
    message: "Ποιος το έφτιαξε;"
  });

  const firstResponse = await fetch(`${baseUrl}/chat`, {
    method: "POST",
    headers,
    body
  });
  const secondResponse = await fetch(`${baseUrl}/chat`, {
    method: "POST",
    headers,
    body
  });

  assert.equal(firstResponse.status, 200);
  assert.equal(secondResponse.status, 429);
  assert.deepEqual(await secondResponse.json(), {
    ok: false,
    error: "Please wait 1 second before asking again."
  });
});
