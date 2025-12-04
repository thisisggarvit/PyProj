// backend/services/intent/test_intent.js
require("dotenv").config();

const { extractUserIntent } = require("./extractIntent");

(async () => {
  const userText = `
    Hey my name is Garvit,
    I'm 24,
    my favorite movies are Interstellar, Inception, and Arrival,
    I like psychological thrillers and sci-fi,
    right now I feel like watching something mind-bending.
  `;

  const result = await extractUserIntent(userText);
  console.log("RESULT:", result);
})();
