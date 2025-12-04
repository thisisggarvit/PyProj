import { useState } from "react";
import "./App.css";

export default function App() {
  const [text, setText] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const shorten = (str, limit = 160) =>
    str && str.length > limit ? str.slice(0, limit).trim() + "…" : str;

  async function getRecommendations() {
    if (!text.trim()) return;
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3001/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();
      setResults(data.results);
    } catch (error) {
      console.error(error);
    }

    setLoading(false);
  }

  function resetAll() {
    setText("");
    setResults(null);
  }

  return (
    <div className="page">
      {[...Array(10)].map((_, i) => (
        <div
          key={i}
          className="particle"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
          }}
        />
      ))}

      <h1 className="main-title">Garvit's Entertainment Recommender</h1>

      <div className="center-box">
        <textarea
          className="futuristic-input"
          placeholder="Tell me what you’re in the mood for…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <div className="actions">
          <button className="btn glow" onClick={getRecommendations}>
            {loading ? "Analyzing…" : "Get Recommendations"}
          </button>

          <button className="btn subtle" onClick={resetAll}>
            Reset
          </button>
        </div>
      </div>

      {results && (
        <div className="results">
          {Object.entries(results).map(([category, items]) => (
            <div key={category} className="section">
              <h2 className="section-title">{category.toUpperCase()}</h2>

              <div className="card-grid">
                {items.map((item) => (
                  <div className="rec-card" key={item.id}>
                    <img src={item.image} alt={item.title} />
                    <h3>{item.title}</h3>
                    <p>{shorten(item.description)}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
