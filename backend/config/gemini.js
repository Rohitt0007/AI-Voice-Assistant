import axios from "axios";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const ALLOWED_TYPES = [
  "general",
  "google_search",
  "youtube_search",
  "youtube_play",
  "get_date",
  "get_time",
  "get_day",
  "get_month",
  "calculater_open",
  "instagram_open",
  "facebook_open",
  "weather-show",
];

// Models ki list: pehla fail ho to agla try hoga
const getModels = () => {
  const fromEnv = process.env.GEMINI_MODELS;

  const list = fromEnv
    ? fromEnv.split(",").map((m) => m.trim())
    : [
        "gemini-3.8-flash",
        "gemini-3.7-flash",
        "gemini-3.6-flash",
        "gemini-3.5-flash-lite",
      ];

  return list.filter(Boolean);
};

const callGemini = async (apiUrl, apiKey, prompt) => {
  const models = getModels();
  let lastError;

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Gemini call -> model: ${model}, attempt: ${attempt}`);

        const response = await axios.post(
          apiUrl,
          { model, input: prompt },
          {
            headers: {
              "x-goog-api-key": apiKey,
              "Content-Type": "application/json",
              "Api-Revision": "2026-05-20",
            },
            timeout: 20000,
          },
        );

        console.log(`Gemini success with model: ${model}`);
        return response;
      } catch (error) {
        lastError = error;
        const status = error.response?.status;

        const isTemporary = status === 503 || status === 429 || !status;

        // Model naam galat ho (404) ya request galat ho (400) to agle model pe jao
        if (status === 404 || status === 400) {
          console.log(
            `Model ${model} failed (status ${status}): ${
              error.response?.data?.error?.message || error.message
            }`,
          );
          break;
        }

        // Key / permission problem: retry ka fayda nahi
        if (status === 401 || status === 403) {
          throw error;
        }

        if (isTemporary) {
          console.log(
            `Model ${model} temporary error (status: ${status || "network"})`,
          );
          await sleep(700 * attempt);
          continue;
        }

        throw error;
      }
    }
  }

  throw lastError;
};

const geminiResponse = async (command, assistantName, userName) => {
  try {
    const apiUrl = process.env.GEMINI_API_URL;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiUrl || !apiKey) {
      throw new Error("Gemini API URL or API Key is missing");
    }

    const prompt = `
You are ${assistantName || "Assistant"}, a personal AI voice assistant
for ${userName || "User"}.

Understand the user's command and classify it into one of these types:

1. general
2. google_search
3. youtube_search
4. youtube_play
5. get_date
6. get_time
7. get_day
8. get_month
9. calculater_open
10. instagram_open
11. facebook_open
12. weather-show

Rules:

- For normal questions and conversations use "general".
- For Google search requests use "google_search".
- For YouTube search requests use "youtube_search".
- For playing a song or video on YouTube use "youtube_play".
- For current date use "get_date".
- For current time use "get_time".
- For current day use "get_day".
- For current month use "get_month".
- For calculator requests use "calculater_open".
- For Instagram opening requests use "instagram_open".
- For Facebook opening requests use "facebook_open".
- For weather requests use "weather-show".

Keep the response short and natural because it will be spoken
through a voice assistant.

Return ONLY a valid JSON object.
Do not use markdown or code blocks.

Required JSON format:
{
  "type": "general",
  "userInput": "original user command",
  "response": "short assistant response"
}

User command: ${command}
`;

    const response = await callGemini(apiUrl, apiKey, prompt);

    // Interactions API response se text nikalo
    const steps = response.data.steps || [];

    const modelText = steps
      .filter((step) => step.type === "model_output")
      .flatMap((step) => step.content || [])
      .filter((item) => item.type === "text")
      .map((item) => item.text)
      .join("");

    if (!modelText) {
      console.log(
        "Unexpected Gemini response shape:",
        JSON.stringify(response.data).slice(0, 800),
      );
      throw new Error("Gemini returned an empty response");
    }

    const cleanText = modelText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const startIndex = cleanText.indexOf("{");
    const endIndex = cleanText.lastIndexOf("}");

    if (startIndex === -1 || endIndex === -1) {
      throw new Error("Invalid JSON response from Gemini");
    }

    const parsedResult = JSON.parse(cleanText.slice(startIndex, endIndex + 1));

    if (!ALLOWED_TYPES.includes(parsedResult.type)) {
      parsedResult.type = "general";
    }

    return {
      type: parsedResult.type,
      userInput: parsedResult.userInput || command,
      response: parsedResult.response || "How can I help you?",
    };
  } catch (error) {
    console.log("Gemini API Error:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });

    throw error;
  }
};

export default geminiResponse;
