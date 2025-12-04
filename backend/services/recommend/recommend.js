// backend/services/recommend/recommend.js
require("dotenv").config();
const fs = require("fs");
const path = require("path");

// ---------- LOAD DATA WITH EMBEDDINGS ----------
const DATA_PATH = path.join(
  __dirname,
  "../../data/processed/content_with_embeddings.json"
);

if (!fs.existsSync(DATA_PATH)) {
  console.error("❌ content_with_embeddings.json NOT FOUND at:", DATA_PATH);
  throw new Error("Embeddings file missing — run embed_dataset.js first.");
}

console.log("✔ Loaded embeddings from:", DATA_PATH);

// This is an ARRAY of items, each with an `embedding` field
const items = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));

// ---------- COSINE SIMILARITY ----------
function cosineSimilarity(a, b) {
  let dot = 0,
    normA = 0,
    normB = 0;

  const len = Math.min(a.length, b.length); // safety

  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (!normA || !normB) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ---------- USER EMBEDDING ----------
async function getUserEmbedding(text) {
  const response = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      // use the same model you used in embed_dataset.js
      model: "text-embedding-3-small",
      input: text,
    }),
  });

  const json = await response.json();

  if (!json.data || !json.data[0]) {
    console.error("❌ OpenAI embedding error:", json);
    throw new Error("OpenAI embedding failed");
  }

  return json.data[0].embedding;
}

// ---------- MAIN RECOMMENDER ----------
async function recommend(text) {
  const userEmbedding = await getUserEmbedding(text);

  // 1) Score every item vs userEmbedding
  const scored = items.map((item) => ({
    ...item,
    score: cosineSimilarity(userEmbedding, item.embedding),
  }));

  // 2) Group by type
  const groups = {
    movie: [],
    tvshow: [],
    podcast: [],
    music: [],
    audiobook: [],
  };

  for (const item of scored) {
    if (groups[item.type]) {
      groups[item.type].push(item);
    }
  }

  // 3) Sort & take top 3 per category, strip the heavy embedding from response
  const pickTop3 = (arr) =>
    arr
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(({ embedding, ...rest }) => rest);

  return {
    movie: pickTop3(groups.movie),
    tvshow: pickTop3(groups.tvshow),
    podcast: pickTop3(groups.podcast),
    music: pickTop3(groups.music),
    audiobook: pickTop3(groups.audiobook),
  };
}

module.exports = { recommend };
