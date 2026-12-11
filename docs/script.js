// Capital City Quiz - browser version (replaces the Express route and Postgres query)

let quiz = [];
let totalScore = 0;
let question = null;

const form = document.getElementById("quiz-form");
const countryName = document.getElementById("countryName");
const scoreEl = document.getElementById("score");
const input = document.getElementById("userInput");
const button = document.getElementById("submitBtn");
const res = await fetch("countries.csv");

// Splits one CSV line, keeping commas that are inside quotes
function parseLine(line) {
  const cols = [];
  let current = "";
  let inQuotes = false;

  for (const char of line) {
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      cols.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  cols.push(current.trim());
  return cols;
}

async function loadQuiz() {
  try {
    const res = await fetch("countries.csv");
    if (!res.ok) throw new Error("HTTP " + res.status);

    const text = await res.text();
    const rows = text
      .trim()
      .split(/\r?\n/)
      .filter((line) => line.trim() !== "")
      .map(parseLine);

    // Skip a header row such as "id,country,capital" or "country,capital"
    const firstRow = rows[0].map((c) => c.toLowerCase());
    const hasHeader = firstRow.includes("country") || firstRow.includes("capital");
    const data = hasHeader ? rows.slice(1) : rows;

    // Column order: country, capital.
    // If your CSV starts with an id column (id,country,capital), change this to:
    //   ([id, country, capital]) => ({ country, capital })
    quiz = data.map(([country, capital]) => ({ country, capital }));

    nextQuestion();
  } catch (err) {
    countryName.textContent = "Could not load countries.csv";
    console.error(err);
  }
}

function nextQuestion() {
  question = quiz[Math.floor(Math.random() * quiz.length)];
  countryName.textContent = question.country;
  input.value = "";
  input.focus();
}

form.addEventListener("submit", (e) => {
  e.preventDefault(); // stops the form from posting to /submit
  if (!question) return;

  const wasCorrect =
    input.value.trim().toLowerCase() === question.capital.toLowerCase();

  if (wasCorrect) {
    totalScore++;
    scoreEl.textContent = totalScore;
    button.innerHTML = 'SUBMIT<span class="checkmark">✔</span>';
    nextQuestion();
  } else {
    button.innerHTML = 'SUBMIT<span class="cross" id="error">✖</span>';
    alert("Game over! Final best score: " + totalScore);
    document.getElementById("app").innerHTML =
      '<a href="./" class="restart-button">Restart</a>';
  }
});

loadQuiz();