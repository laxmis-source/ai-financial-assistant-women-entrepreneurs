
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST requests are allowed.",
    });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      error: "Gemini API key is not configured.",
    });
  }

  try {
    const { action, description, categories, summary, transactions } =
      req.body || {};

    let prompt;

    if (action === "categorize") {
      if (!description || typeof description !== "string") {
        return res.status(400).json({
          error: "Please provide a transaction description.",
        });
      }

      const allowedCategories = Array.isArray(categories)
        ? categories.slice(0, 30)
        : [];

      prompt = `
You are FinSakhi, an AI assistant for small-business financial management.

Suggest the most suitable category for this transaction.

Transaction description: ${description.slice(0, 300)}

Available categories: ${JSON.stringify(allowedCategories)}

Choose only from the available categories.
If none fits, choose "Other Expense" or "Other Income" as appropriate.

Return valid JSON only:
{
  "category": "category name",
  "reason": "short explanation"
}
`;
    } else if (action === "explain") {
      if (!summary || typeof summary !== "object") {
        return res.status(400).json({
          error: "Please provide financial summary data.",
        });
      }

      prompt = `
You are FinSakhi, a friendly financial assistant for women-led small businesses.

Explain these financial figures in simple English.
Identify useful observations and practical suggestions.
Do not invent figures or claim certainty about future profits.
Do not provide professional investment or tax advice.

Financial summary:
${JSON.stringify(summary).slice(0, 5000)}

Transaction records (if provided):
${JSON.stringify(
  Array.isArray(transactions) ? transactions.slice(0, 50) : []
).slice(0, 8000)}

Give a concise explanation with:
1. What the figures mean.
2. Important spending or income observations.
3. Two practical suggestions.
`;
    } else {
      return res.status(400).json({
        error: "Invalid AI action.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
    });

    return res.status(200).json({
      success: true,
      result: response.text,
    });
  } catch (error) {
    console.error("FinSakhi AI error:", error);

    return res.status(500).json({
      error: "The AI request could not be completed. Please try again.",
    });
  }
}
