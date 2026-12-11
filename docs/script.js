// Capital City Quiz - browser version (replaces the Express route and Postgres query)

let quiz = [];
let totalScore = 0;
let question = null;

const form = document.getElementById("quiz-form");
const countryName = document.getElementById("countryName");
const scoreEl = document.getElementById("score");
const input = document.getElementById("userInput");
const button = document.getElementById("submitBtn");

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
    const res = await fetch("capitals.csv");
    if (!res.ok) throw new Error("HTTP " + res.status);

    const text = await res.text();
    const rows = text
      .trim()
      .split(/\r?\n/)
      .filter((line) => line.trim() !== "")
      .map(parseLine);

    // Strip an invisible BOM character that some CSV exports add to the first cell
    rows[0][0] = rows[0][0].replace(/^\uFEFF/, "");

    const header = rows[0].map((c) => c.toLowerCase());
    const hasHeader = header.includes("country") || header.includes("capital");
    const data = hasHeader ? rows.slice(1) : rows;

    // Find the columns by name when there is a header row.
    // Without a header: 3 columns = id,country,capital; 2 columns = country,capital.
    let countryIdx = rows[0].length >= 3 ? 1 : 0;
    let capitalIdx = rows[0].length >= 3 ? 2 : 1;
    if (hasHeader) {
      if (header.includes("country")) countryIdx = header.indexOf("country");
      if (header.includes("capital")) capitalIdx = header.indexOf("capital");
    }

    quiz = data.map((row) => ({
      country: row[countryIdx],
      capital: row[capitalIdx],
    }));

    console.log("Loaded", quiz.length, "rows. First row:", quiz[0]);

    nextQuestion();
  } catch (err) {
    countryName.textContent = "Could not load capitals.csv";
    console.error(err);
  }
}

function nextQuestion() {
  question = quiz[Math.floor(Math.random() * quiz.length)];
  countryName.textContent = question.country;
  input.value = "";
  input.focus();
}

function loadCountry() {
    if (!sessionStorage.getItem("loadedCountry")) {
        alert("Welcome to the Capital City Quiz! You will be asked to name the capital city of a country. Figure out without using google! Good luck!");
        sessionStorage.setItem("loadedCountry", "true");
    }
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