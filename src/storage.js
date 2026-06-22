const fs = require("fs");
const path = require("path");

const COOLDOWN_MS = 1000;
const STORAGE_FILE =
  process.env.AETHER_COOLDOWN_FILE ||
  path.join(__dirname, "..", "data", "cooldowns.json");
const TEMP_FILE = `${STORAGE_FILE}.tmp`;

function loadCooldowns() {
  try {
    const contents = fs.readFileSync(STORAGE_FILE, "utf8");
    const parsed = JSON.parse(contents);

    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Could not read cooldown storage:", error.message);
    }

    return {};
  }
}

const cooldowns = loadCooldowns();

function saveCooldowns(now) {
  for (const [userId, timestamp] of Object.entries(cooldowns)) {
    if (!Number.isFinite(timestamp) || now - timestamp >= COOLDOWN_MS) {
      delete cooldowns[userId];
    }
  }

  fs.mkdirSync(path.dirname(STORAGE_FILE), { recursive: true });
  fs.writeFileSync(TEMP_FILE, JSON.stringify(cooldowns, null, 2));
  fs.renameSync(TEMP_FILE, STORAGE_FILE);
}

function checkAndSetCooldown(userId) {
  const now = Date.now();
  const previousRequest = cooldowns[userId];

  if (
    Number.isFinite(previousRequest) &&
    now - previousRequest < COOLDOWN_MS
  ) {
    return {
      allowed: false,
      retryAfterMs: COOLDOWN_MS - (now - previousRequest)
    };
  }

  cooldowns[userId] = now;
  saveCooldowns(now);

  return {
    allowed: true,
    retryAfterMs: 0
  };
}

module.exports = {
  checkAndSetCooldown
};
