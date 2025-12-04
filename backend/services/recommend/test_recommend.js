const recommend = require("./recommend");

(async () => {
  const input = "I want something thrilling and mind-bending";
  const results = await recommend(input);

  console.log("\n🎯 Category-Balanced Recommendations\n");

  for (const category of Object.keys(results)) {
    console.log(`\n=== ${category.toUpperCase()} ===`);
    results[category].forEach((item, i) => {
      console.log(`${i + 1}. ${item.title} — score: ${item.score.toFixed(4)}`);
    });
  }
})();
