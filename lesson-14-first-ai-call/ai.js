// ============================================================
// ai.js — Lesson 14: YOUR FIRST CALL TO AN AI MODEL
//
// This file runs with NODE.JS in the terminal, NOT in the browser.
//   Browser JS  -> runs on the USER's computer -> anyone can see the code
//   Node.js     -> runs on YOUR computer/server -> the key stays secret
// That's the answer to your interview question, in practice.
//
// HOW TO RUN (in the VS Code terminal):
//   cd lesson-14-first-ai-call
//   npm start
// ("npm start" runs the "start" script in package.json:
//    node --env-file=.env ai.js   -> loads your .env, then runs this file)
//
// WHERE THIS SHOWS UP AT WORK:
//   This exact request/response pattern is how every company calls
//   Claude, GPT or Gemini. An FDE writes this on day one at a client.
// ============================================================
import { readFile } from "node:fs/promises";

// ---------- PART 1: configuration ----------
// process.env = the environment variables (loaded from your .env file).
// The key NEVER appears in the code itself.
const API_KEY = process.env.ANTHROPIC_API_KEY;
const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-haiku-5-5";   // the fastest and cheapest Claude model
const INPUT_PRICE_PER_MILLION = 0.1;
const OUTPUT_PRICE_PER_MILLION = 0.5;
const portfolioText = await readFile("portfolio.json", "utf8");

// Fail fast with a clear message if the key is missing (guard clause!)
if (!API_KEY || API_KEY === "paste-your-key-here") {
  console.error("Missing API key. Create a .env file (see .env.example).");
  process.exit(1);   // stop the program. 1 = "ended with an error"
}


// ---------- PART 2: calling the model ----------
// Same pattern as lesson 13 (fetch + await + response.ok + try/catch),
// with 2 differences:
//   method: "POST"  -> we SEND data (lesson 13 only asked for data: "GET")
//   headers         -> extra info: our key, the API version, the format
//   body            -> what we send, converted to JSON text

async function askClaude(question, systemPrompt) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "x-api-key": API_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json"
    },
    body: JSON.stringify({          // JSON.stringify = JS object -> JSON text
      model: MODEL,
      max_tokens: 1000,              // max length of the answer (also limits cost)
      system: systemPrompt,
      messages: [
        { role: "user", content: question }
      ]
    })
  });

  if (!response.ok) {
    // APIs explain their errors in the body. Read it to know WHAT went wrong.
    const errorBody = await response.text();
    throw new Error("API error " + response.status + ": " + errorBody);
  }

  const data = await response.json();
  // Uncomment the next line ONCE to see the full response structure:
  // console.log(JSON.stringify(data, null, 2));

  return data
}


// ---------- PART 3: run it ----------
async function main() {
  try {
    const prompt = "Analyze the risks of this portfolio: " + portfolioText;
    const systemPrompt = `Respond with only JSON Format. No extra text, no markdown. 
    Respond for a Junior Risk Analyst. This is the format to follow 
    { "risk_level": "low" | "medium" | "high", "main_risks": ["...", "..."], "summary": "one sentence" }`;
    const data = await askClaude(prompt, systemPrompt);
    // The answer text lives inside data.content (an array of blocks)
    //console.log("\nClaude says:\n" + data.content[0].text);
    const textBlock = data.content.find((block) => block.type === "text");
    //console.log("\nClaude says:\n" + textBlock.text);

    let result;
    try {
      result = JSON.parse(textBlock.text);
    } catch (parseError) {
      console.error("The model did not return valid JSON. This is what it sent:");
      console.error(textBlock.text);
      return;
    }
    console.log("");
    console.log("Risk level:", result.risk_level.toUpperCase());
    console.log("Main risks:");
    for (const risk of result.main_risks) {
      console.log("- " + risk);
    }
    console.log("Summary:", result.summary);
    // TOKENS = the units AI models count (≈ 3/4 of a word each).
    // You pay per token: input (your question) + output (the answer).
    console.log("");
    if (result.risk_level.toUpperCase() === "HIGH") {
      console.log("ALERT: High Risk Portfolio");
    }
    console.log("\nTokens used:", data.usage.input_tokens, "in /", data.usage.output_tokens, "out");
    const cost = estimateCost(data.usage);
    console.log("Total Price in USD: $" + cost.toFixed(6) );
  } catch (error) {
    console.error("Something went wrong:", error.message);
  }
}

function estimateCost(usage) {

  const tokensIn = usage.input_tokens;
  const tokensOut = usage.output_tokens;
  const totalPrice = ((tokensIn * INPUT_PRICE_PER_MILLION + tokensOut * OUTPUT_PRICE_PER_MILLION) / 1000000);
  return totalPrice;
}

main();


// ============================================================
// YOUR EXERCISES
// 4. COST TRACKER: write a function estimateCost(usage) that returns the
//    cost in dollars. Look up the current price per million tokens for
//    this model on Anthropic's pricing page and store the prices in
//    UPPER_CASE constants. Print it with toFixed(6).
//
// 5. BREAK IT: put a wrong key in .env and run again. What status code
//    do you get? What does the error body say? Put the real key back.
// ============================================================
