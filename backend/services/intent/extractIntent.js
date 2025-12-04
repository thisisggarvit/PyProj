// backend/services/intent/extractIntent.js
require("dotenv").config({ path: __dirname + "/../../.env" });

const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function extractUserIntent(text) {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `Extract structured information from the user message.
Return ONLY valid JSON with fields:
- name
- age
- favorite_items
- favorite_genres
- mood
- current_preference
- raw_text`,
        },
        { role: "user", content: text },
      ],
      temperature: 0.1,
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0].message.content;

    // Clean and parse JSON safely
    const cleaned = raw
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleaned);
  } catch (err) {
    console.error("extractUserIntent ERROR:", err);
    return { error: "Unable to extract user intent." };
  }
}

module.exports = { extractUserIntent };
