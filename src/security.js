const crypto = require("crypto");

function secureHash(value) {
  return crypto.createHash("sha256").update(value).digest();
}

function requireAetherKey(request, response, next) {
  const configuredKey = process.env.AETHER_AI_KEY;

  if (!configuredKey) {
    console.error("AETHER_AI_KEY is not configured.");

    return response.status(500).json({
      ok: false,
      error: "Aether AI is not configured."
    });
  }

  const providedKey = request.get("x-aether-key");

  if (
    typeof providedKey !== "string" ||
    !crypto.timingSafeEqual(secureHash(providedKey), secureHash(configuredKey))
  ) {
    return response.status(401).json({
      ok: false,
      error: "Unauthorized."
    });
  }

  return next();
}

module.exports = {
  requireAetherKey
};
