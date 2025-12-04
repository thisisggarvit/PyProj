require("dotenv").config();
const fs = require("fs");
const path = require("path");

// FIX for `fetch is not a function`
const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));

const OUT_PATH = path.join(__dirname, "../../data/raw/itunes_content.json");

// Normalize iTunes item → uniform format
function normalize(item, type) {
  return {
    id: `${type}-${item.trackId || item.collectionId}`,
    title: item.trackName || item.collectionName || "Untitled",
    genre: item.primaryGenreName ? [item.primaryGenreName] : [],
    description: item.longDescription || item.shortDescription || item.description || "",
    poster: item.artworkUrl100 || null,
    type,
    source: "itunes",
  };
}

// Generic iTunes fetcher
async function fetchCategory(term, media, limit = 200, type) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
    term
  )}&media=${media}&limit=${limit}`;

  try {
    const res = await fetch(url);
    const json = await res.json();
    if (!json.results) return [];
    return json.results.map((item) => normalize(item, type));
  } catch (err) {
    console.error(`❌ iTunes fetch failed for ${term}:`, err.message);
    return [];
  }
}

async function main() {
  console.log("🚀 Fetching iTunes content...");

  // MUSIC
  const music = [
    ...(await fetchCategory("top hits", "music", 200, "music")),
    ...(await fetchCategory("rock", "music", 200, "music")),
    ...(await fetchCategory("pop", "music", 200, "music")),
  ];
  console.log(`🎵 music: ${music.length}`);

  // PODCASTS
  const podcasts = [
    ...(await fetchCategory("news", "podcast", 100, "podcast")),
    ...(await fetchCategory("true crime", "podcast", 100, "podcast")),
  ];
  console.log(`🎙️ podcasts: ${podcasts.length}`);

  // TV SHOWS
  const tvShows = [
    ...(await fetchCategory("sitcom", "tvShow", 100, "tvShow")),
    ...(await fetchCategory("drama series", "tvShow", 100, "tvShow")),
  ];
  console.log(`📺 tvShow: ${tvShows.length}`);

  // AUDIOBOOKS
  const audiobooks = [
    ...(await fetchCategory("fiction", "audiobook", 100, "audiobook")),
    ...(await fetchCategory("self help", "audiobook", 100, "audiobook")),
  ];
  console.log(`📚 audiobook: ${audiobooks.length}`);

  const final = [...music, ...podcasts, ...tvShows, ...audiobooks];

  fs.writeFileSync(OUT_PATH, JSON.stringify(final, null, 2));

  console.log("\n💾 Saved:", OUT_PATH);
  console.log("📦 Total iTunes items:", final.length);
}

main();
