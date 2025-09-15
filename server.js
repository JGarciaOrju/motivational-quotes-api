import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;
const DATA_FILE = "./data/quotes.json";

// --- Helpers --- //
const loadQuotes = () => JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

const saveQuotes = (data) =>
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

let quotes = loadQuotes();

const rand = (n) => Math.floor(Math.random() * n);

// --- Rutas --- //

// Bienvenida
app.get("/", (_req, res) => {
  res.send("✨ Bienvenido a la API de frases motivacionales 🚀");
});

// Todas las frases con filtros
app.get("/quotes", (req, res) => {
  const { author, tag, q, lang } = req.query;
  let results = [...quotes];

  if (author) {
    const a = author.toLowerCase();
    results = results.filter(
      (x) => x.author && x.author.toLowerCase().includes(a)
    );
  }

  if (tag) {
    const t = tag.toLowerCase();
    results = results.filter((x) =>
      (x.tags || []).some((tt) => tt.toLowerCase() === t)
    );
  }

  if (lang) {
    const l = lang.toLowerCase();
    results = results.filter((x) =>
      (x.tags || []).some((tt) => tt.toLowerCase() === l)
    );
  }

  if (q) {
    const s = q.toLowerCase();
    results = results.filter(
      (x) =>
        x.text.toLowerCase().includes(s) ||
        (x.author && x.author.toLowerCase().includes(s))
    );
  }

  res.json({ count: results.length, quotes: results });
});

// Frase aleatoria
app.get("/quotes/random", (req, res) => {
  let pool = [...quotes];
  const { author, tag, lang } = req.query;

  if (author) {
    const a = author.toLowerCase();
    pool = pool.filter((x) => x.author && x.author.toLowerCase().includes(a));
  }

  if (tag) {
    const t = tag.toLowerCase();
    pool = pool.filter((x) =>
      (x.tags || []).some((tt) => tt.toLowerCase() === t)
    );
  }

  if (lang) {
    const l = lang.toLowerCase();
    pool = pool.filter((x) =>
      (x.tags || []).some((tt) => tt.toLowerCase() === l)
    );
  }

  if (pool.length === 0)
    return res.status(404).json({ error: "No quotes match the filter." });

  res.json(pool[rand(pool.length)]);
});

// Buscar frase por ID
app.get("/quotes/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const quote = quotes.find((q) => q.id === id);

  if (!quote) return res.status(404).json({ error: "Quote not found." });
  res.json(quote);
});

// Agregar nueva frase
app.post("/quotes", (req, res) => {
  const { text, author = "Anónimo", tags = [] } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Field 'text' is required." });
  }

  const id = quotes.length ? Math.max(...quotes.map((q) => q.id || 0)) + 1 : 1;
  const newQuote = {
    id,
    text: text.trim(),
    author: author.trim(),
    tags,
  };

  quotes.push(newQuote);
  saveQuotes(quotes);

  res.status(201).json(newQuote);
});

// --- Servidor --- //
app.listen(PORT, () => {
  console.log(`✅ Quotes API running on http://localhost:${PORT}`);
});
