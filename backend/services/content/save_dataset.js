// backend/services/content/save_dataset.js

const fs = require("fs");
const path = require("path");

// import fetch
const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));

const {
  normalizeMovie,
  normalizeTV,
  normalizePodcast,
  normalizeMusic,
  normalizeBook,
} = require("./normalize_itunes");

const BASE_URL = "https://itunes.apple.com/search";

// Generic Apple Search API call
async function itunesSearch(params) {
  const url = new URL(BASE_URL);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, String(value));
  });

  const res = await fetch(url.toString());
  const data = await res.json();
  return data.results || [];
}

async function main() {
  console.log("🎬 Fetching movies...");
  const movies = await itunesSearch({
    term: "movie",
    country: "us",
    entity: "movie",
    limit: 50,
  });

  console.log("📺 Fetching TV shows...");
  const tvShows = await itunesSearch({
    term: "tv",
    country: "us",
    entity: "tvSeason",
    limit: 50,
  });

  console.log("🎙 Fetching podcasts...");
  const podcasts = await itunesSearch({
    term: "podcast",
    country: "us",
    entity: "podcast",
    limit: 50,
  });

  console.log("🎵 Fetching music...");
  const music = await itunesSearch({
    term: "top",
    country: "us",
    entity: "song",
    limit: 50,
  });

  console.log("📚 Fetching books...");
  const books = await itunesSearch({
    term: "book",
    country: "us",
    entity: "audiobook",
    limit: 50,
  });

  // Normalize everything
  const dataset = [
    ...movies.map(normalizeMovie),
    ...tvShows.map(normalizeTV),
    ...podcasts.map(normalizePodcast),
    ...music.map(normalizeMusic),
    ...books.map(normalizeBook),
  ];

  console.log(`\n📦 Total items: ${dataset.length}`);

  // Output file path
  const outputPath = path.join(
    __dirname,
    "../../data/raw/content.json"
  );

  // Ensure folder exists
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  // Save dataset
  fs.writeFileSync(outputPath, JSON.stringify(dataset, null, 2));

  console.log(`\n💾 Saved dataset to: ${outputPath}`);
}

main().catch((err) => console.error("ERROR:", err));
