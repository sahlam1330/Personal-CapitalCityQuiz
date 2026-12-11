import express from "express";
import bodyParser from "body-parser";
import session from "express-session";
import env from "dotenv";
import pg from "pg";

const app = express();
const port = 3000;
env.config();

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
})
);

const db = new pg.Client({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,               
})

db.connect();

let quiz = [];

db.query("SELECT * FROM capitals", (err, res) => {
  if(err) {
    console.error("Error executing query", err.stack);
  } else {
    quiz = res.rows
  }
  db.end();
})

let totalCorrect = 0;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let currentQuestion = {};

// GET home page
/*await is used within an async function to pause
the execution of that async function until a promise is settled*/
app.get("/", async (req, res) => {
  totalCorrect = 0;
  await nextQuestion();
  await loadCountry();
  console.log(currentQuestion);
  res.render("index.ejs", { question: currentQuestion });
});

// POST a new post
app.post("/submit", (req, res) => {
  let answer = req.body.answer.trim();
  let isCorrect = false;
  if (currentQuestion.capital.toLowerCase() === answer.toLowerCase()) {
    totalCorrect++;
    console.log(totalCorrect);
    isCorrect = true;
  }

  //DIY middleware
  nextQuestion();
  res.render("index.ejs", {
    question: currentQuestion,
    wasCorrect: isCorrect,
    totalScore: totalCorrect,
  });
});

//async means code runs independently 
async function nextQuestion() {
  const randomCountry = quiz[Math.floor(Math.random() * quiz.length)];
  currentQuestion = randomCountry;
}

async function loadCountry() {
    if (!sessionStorage.getItem("loadedCountry")) {
        alert("Welcome to the Capital City Quiz! You will be asked to name the capital city of a country. Figure out without using google! Good luck!");
        sessionStorage.setItem("loadedCountry", "true");
    }
}

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});

