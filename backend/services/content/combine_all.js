// services/content/combine_all.js
const fs = require("fs");
const path = require("path");

// ---------- NORMALIZE TYPE ----------
function normalizeType(rawType) {
  if (!rawType) return null;

  let t = rawType.toString().toLowerCase();

  if (t.includes("movie") || t.includes("film")) return "movie";

  if (t.includes("tv") || t.includes("show") || t.includes("series"))
    return "tvshow";

  if (t.includes("podcast")) return "podcast";

  if (
    t.includes("song") ||
    t.includes("music") ||
    t.includes("track") ||
    t.includes("artist")
  )
    return "music";

  if (t.includes("audiobook") || t.includes("book")) return "audiobook";

  return null;
}

// ---------- LOAD JSON SAFELY ----------
function loadJSON(filePath) {
  if (!fs.existsSync(filePath)) return [];
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (e) {
    console.error("❌ Failed to parse:", filePath, e);
    return [];
  }
}

// ---------- MAIN ----------
async function main() {
  const imdbPath = path.join(__dirname, "../../data/raw/movies_fast.json");
  const itunesPath = path.join(__dirname, "../../data/raw/itunes_content.json");
  const outputPath = path.join(
    __dirname,
    "../../data/raw/combined_content.json"
  );

  const imdbMovies = loadJSON(imdbPath);
  const itunesData = loadJSON(itunesPath);

  console.log("🔗 Combining IMDb movies + iTunes data...");

  console.log("🎬 IMDb movies:", imdbMovies.length);
  console.log("🎵 iTunes items:", itunesData.length);

  // Normalize all iTunes items
  const cleanedItunes = itunesData
    .map((item) => {
      const finalType = normalizeType(
        item.type || item.kind || item.wrapperType
      );

      if (!finalType) return null;

      return {
        id: item.id || item.trackId || item.collectionId || `${item.title}-${Math.random()}`,
        title: item.title || item.trackName || item.collectionName || "Untitled",
        description: item.description || item.shortDescription || "",
        type: finalType,
        source: "itunes",
        genre: item.genre || item.genres || [],
        image:
          item.poster ||
          item.artworkUrl600 ||
          item.artworkUrl100 ||
          item.artworkUrl60 ||
          null,
      };
    })
    .filter(Boolean);

  // Normalize IMDb movies
  const cleanedMovies = imdbMovies.map((m) => ({
    id: m.id,
    title: m.title,
    description: m.description || "",
    type: "movie",
    genre: m.genre || [],
    image: m.poster || null,
    source: m.source || "imdb-fast",
  }));

  // Combine into one dataset
  const combined = [...cleanedMovies, ...cleanedItunes];

  console.log(`\n📦 Total combined items: ${combined.length}`);

  fs.writeFileSync(outputPath, JSON.stringify(combined, null, 2));

  console.log("\n✅ Combined dataset saved!");
  console.log("📁", outputPath);

  // Show category distribution
  const types = [...new Set(combined.map((x) => x.type))];
  console.log("\n🔍 Types found:", types);
}

main();
