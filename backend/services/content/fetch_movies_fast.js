// backend/services/content/fetch_movies_fast.js
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const fetch = global.fetch || require("node-fetch");

const MOVIES_URL =
  "https://raw.githubusercontent.com/erik-sytnyk/movies-list/master/db.json";

async function fetchMovies() {
  try {
    console.log("🎬 Fetching movies (fast, 400+ movies, no API key)...");

    const res = await fetch(MOVIES_URL, { redirect: "follow" });
    const text = await res.text();

    if (text.startsWith("<!DOCTYPE")) {
      throw new Error("Received HTML instead of JSON. Source blocked.");
    }

    const json = JSON.parse(text);

    if (!json || !json.movies || !Array.isArray(json.movies)) {
      throw new Error("Invalid JSON structure.");
    }

    const movies = json.movies.map(m => ({
      id: m.imdb_url || m.title.replace(/\s+/g, "-").toLowerCase(),
      title: m.title,
      year: m.year,
      rating: m.rating || null,
      genre: m.genres || [],
      description: m.plot || "",
      poster: m.posterUrl || "",
      type: "movie",
      source: "imdb-fast"
    }));

    const filePath = path.join(
      __dirname,
      "../../data/raw/movies_fast.json"
    );

    fs.writeFileSync(filePath, JSON.stringify(movies, null, 2));

    console.log(`\n💾 Saved ${movies.length} movies`);
    console.log(`📁 ${filePath}`);
  } catch (err) {
    console.error("❌ Movie fetch failed:", err.message || err);
  }
}

fetchMovies();
