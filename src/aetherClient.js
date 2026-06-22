class AetherAIClient {
  constructor(options = {}) {
    const { baseUrl, apiKey } = options;

    if (!baseUrl || !apiKey) {
      throw new Error("AetherAIClient requires baseUrl and apiKey.");
    }

    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.apiKey = apiKey;
  }

  async chat(userId, message) {
    const response = await fetch(`${this.baseUrl}/chat`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-aether-key": this.apiKey
      },
      body: JSON.stringify({ userId, message })
    });

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(data.error || "Aether AI request failed.");
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  }

  async health() {
    const response = await fetch(`${this.baseUrl}/health`);
    return response.json();
  }
}

module.exports = {
  AetherAIClient
};
