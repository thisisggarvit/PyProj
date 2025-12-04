// backend/services/embeddings/embed_dataset.js
require("dotenv").config({ path: __dirname + "/../../.env" });
const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function embedBatch(texts) {
  const response = await client.embeddings.create({
    model: "text-embedding-3-small",
    input: texts,
  });

  return response.data.map(e => e.embedding);
}

async function embedDataset() {
  const inputPath = path.join(__dirname, "../../data/raw/combined_content.json");
  const outputPath = path.join(__dirname, "../../data/processed/content_with_embeddings.json");

  if (!fs.existsSync(inputPath)) {
    console.error("❌ combined_content.json NOT FOUND");
    return;
  }

  const items = JSON.parse(fs.readFileSync(inputPath, "utf8"));
  console.log(`🔍 Embedding ${items.length} items...`);

  const batchSize = 50;
  let all = [];

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const texts = batch.map(
      item => `${item.title} — ${item.description || ""} — ${item.kind}`
    );

    const embeddings = await embedBatch(texts);

    embeddings.forEach((embedding, idx) => {
      all.push({
        ...batch[idx],
        embedding,
      });
    });

    console.log(` → Embedded ${Math.min(i + batchSize, items.length)} items`);
  }

  fs.writeFileSync(outputPath, JSON.stringify(all, null, 2));
  console.log(`💾 Saved embeddings to: ${outputPath}`);
  console.log("✨ Embedding complete!");
}

embedDataset();
