// backend/services/content/normalize_itunes.js

function normalizeMovie(item) {
  return {
    id: `movie_${item.trackId}`,
    type: "movie",
    title: item.trackName,
    genre: item.primaryGenreName || "Unknown",
    description: item.longDescription || item.shortDescription || "",
    artist: item.artistName || "",
    release_year: item.releaseDate ? item.releaseDate.slice(0, 4) : null,
    image: item.artworkUrl100 || "",
    url: item.trackViewUrl || "",
    tags: [item.primaryGenreName].filter(Boolean),
  };
}

function normalizeTV(item) {
  return {
    id: `tv_${item.collectionId}`,
    type: "tv",
    title: item.collectionName,
    genre: item.primaryGenreName || "Unknown",
    description: item.collectionHdPrice ? "TV Season" : "",
    artist: item.artistName || "",
    release_year: item.releaseDate ? item.releaseDate.slice(0, 4) : null,
    image: item.artworkUrl100 || "",
    url: item.collectionViewUrl || "",
    tags: [item.primaryGenreName].filter(Boolean),
  };
}

function normalizePodcast(item) {
  return {
    id: `podcast_${item.collectionId}`,
    type: "podcast",
    title: item.collectionName,
    genre: item.primaryGenreName || "Podcast",
    description: item.description || "",
    artist: item.artistName || "",
    release_year: null,
    image: item.artworkUrl100 || "",
    url: item.collectionViewUrl || "",
    tags: [item.primaryGenreName].filter(Boolean),
  };
}

function normalizeMusic(item) {
  return {
    id: `song_${item.trackId}`,
    type: "song",
    title: item.trackName,
    genre: item.primaryGenreName || "Music",
    description: "",
    artist: item.artistName || "",
    release_year: item.releaseDate ? item.releaseDate.slice(0, 4) : null,
    image: item.artworkUrl100 || "",
    url: item.trackViewUrl || "",
    tags: [item.primaryGenreName].filter(Boolean),
  };
}

function normalizeBook(item) {
  return {
    id: `book_${item.collectionId}`,
    type: "book",
    title: item.collectionName,
    genre: item.primaryGenreName || "Book",
    description: item.description || "",
    artist: item.artistName || "",
    release_year: null,
    image: item.artworkUrl100 || "",
    url: item.collectionViewUrl || "",
    tags: [item.primaryGenreName].filter(Boolean),
  };
}

module.exports = {
  normalizeMovie,
  normalizeTV,
  normalizePodcast,
  normalizeMusic,
  normalizeBook,
};
