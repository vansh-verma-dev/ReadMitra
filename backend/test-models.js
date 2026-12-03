import "dotenv/config";

const res = await fetch(
  "https://generativelanguage.googleapis.com/v1beta/models?pageSize=100",
  { headers: { "x-goog-api-key": process.env.GEMINI_API_KEY } }
);
const data = await res.json();

if (!res.ok) {
  console.log("ERROR:", res.status, data.error?.message);
} else {
  console.log("Models you can use:");
  data.models
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .forEach((m) => console.log(m.name.replace("models/", "")));
}