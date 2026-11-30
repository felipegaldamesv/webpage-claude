// ============================================================
// script.js — Lesson 13: JSON, APIs, fetch, async/await, errors
//
// WHERE THIS SHOWS UP AT WORK:
//   - Every AI model (GPT, Claude, Gemini) is used through an API:
//     you SEND a request, you RECEIVE JSON. Exactly what you'll do here.
//   - Banks move data between systems as JSON all day (prices, trades, risk).
//   - FDE work = connecting a customer's systems to AI through APIs.
// ============================================================
// ---------- PART 1: what is JSON? ----------
// JSON (JavaScript Object Notation) is TEXT that looks like JS objects/arrays.
// Open portfolio.json: it's your array-of-objects from lesson 11, as a file.
// Differences from JS objects:  keys MUST be in "double quotes", no comments,
// no trailing commas. It's the universal language for sending data.
// ---------- PART 2: fetch + async/await ----------
// fetch(url) asks a server (or a file) for data. It takes TIME (network),
// so JavaScript doesn't wait: it gives you a PROMISE ("I'll answer later").
//
//   async  -> marks a function that contains waiting
//   await  -> "wait here until the answer arrives, then continue"
//
// Analogy: ordering food. fetch = placing the order; await = waiting at the
// counter until it's ready; .json() = unwrapping the package.

async function loadPortfolio() {
  const status = document.getElementById("portfolio-status");
  status.textContent = "Loading portfolio...";           // always show loading

  // try / catch: "try this; if ANYTHING fails, run the catch instead
  // of crashing". Networks fail all the time -> professional code
  // ALWAYS handles errors.
  try {
    const response = await fetch("portfolio.json");      // 1. ask

    // response.ok is false for errors like 404 (not found) or 500 (server error)
    if (!response.ok) {
      throw new Error("HTTP error " + response.status); // jump to catch
    }

    const data = await response.json();                  // 2. text -> JS object


    status.textContent = "";
    renderPortfolio(data.positions);
    // 3. use it
    const totalValue = data.positions.reduce((total, p) => total + p.price * p.shares, 0);
    document.getElementById("portfolio-total").textContent = "Total Portfolio value: $" + totalValue.toFixed(2);
    return totalValue;
  } catch (error) {
    status.textContent = "Could not load the portfolio. Please try again.";
    status.classList.add("warning");
    console.error(error);
  }
}

function renderPortfolio(positions) {
  const container = document.getElementById("portfolio");
  container.innerHTML = "";

  for (const position of positions) {
    const card = document.createElement("div");
    card.classList.add("card");

    const title = document.createElement("h3");
    title.textContent = position.ticker + " — " + position.name;

    const value = document.createElement("p");
    value.classList.add("price");
    value.textContent = "$" + (position.shares * position.price).toFixed(2);
    // .toFixed(2) -> always 2 decimals, the standard for money

    card.appendChild(title);
    card.appendChild(value);
    container.appendChild(card);
  }
}


// ---------- PART 3: a REAL API on the internet ----------
// Frankfurter is a free public API with official European Central Bank
// exchange rates. No API key needed. Open this URL in Safari to SEE the JSON:
//   https://api.frankfurter.app/latest?from=USD&to=EUR,GBP,JPY,MXN,BRL
// The part after ? are QUERY PARAMETERS: options you send to the API.

//const RATES_URL = "https://api.frankfurter.app/latest?from=USD&to=EUR,GBP,JPY,MXN,BRL";
const RATES_URL = "https://api.frankfurter.dev/v1/latest?from=USD&to=EUR,GBP,JPY,MXN,BRL";
// UPPER_CASE name = convention for a fixed configuration value


// ============================================================
// YOUR EXERCISES
//
// 2. LIVE RATES: write  async function loadRates()  that, following the
//    SAME pattern as loadPortfolio (loading message, try/catch, response.ok):
//      - fetches RATES_URL
//      - shows each rate as an <li> in #rates, e.g. "1 USD = 0.95 EUR"
//    Hint: the JSON has an object called "rates": { "EUR": 0.95, ... }.
//    To loop over an OBJECT's keys and values:
//        for (const [currency, rate] of Object.entries(data.rates)) { ... }

async function loadRates() {
  const status = document.getElementById("rates-status");
  status.textContent = "Loading FX Rates...";

  try {
    const response = await fetch(RATES_URL);
    if (!response.ok) {
      throw new Error("HTTP error " + response.status);
    }

    const data = await response.json();

    status.textContent = "";


    const rateList = document.getElementById("rates");
    for (const [currency, rate] of Object.entries(data.rates)) {

      const rateItem = document.createElement("li");
      rateItem.textContent = currency + " " + rate.toFixed(4);
      rateList.appendChild(rateItem);
    }
    return data.rates;
  } catch (error) {
    status.textContent = "Could not load the FX Rates. Please, try again!";
    status.classList.add("warning");
    console.error(error);
  }
}


async function showPortfolioInEur() {
  const rates = await loadRates();
  const totalPortfolioUSD = await loadPortfolio();
  const portfolioInEur = document.getElementById("portfolio-in-eur");

  if (rates === undefined || totalPortfolioUSD === undefined) {
    portfolioInEur.textContent = "Unable to load Rates or Portfolio Value.";
    return;
  }
  const totalEur = totalPortfolioUSD * rates.EUR;


  portfolioInEur.textContent = "Portfolio in EUR is: €" + totalEur.toFixed(2);
}

showPortfolioInEur();


