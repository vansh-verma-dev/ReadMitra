import sharp from "sharp";
import { createWorker } from "tesseract.js";

const ALLOWED_LANGS = ["hin", "eng", "hin+eng"];

const preprocessImage = async (buffer) => {
  try {
    return await sharp(buffer)
      .rotate()
      .grayscale()
      .normalize()
      .resize({ width: 5000, withoutEnlargement: true })
      .toBuffer();
  } catch {
    const err = new Error("Invalid or corrupted image");
    err.statusCode = 400;
    throw err;
  }
};

export const extractText = async (buffer, language = "hin+eng") => {
  if (!ALLOWED_LANGS.includes(language)) language = "hin+eng";

  const cleanBuffer = await preprocessImage(buffer);
  const worker = await createWorker(language);

  try {
    const { data } = await worker.recognize(cleanBuffer);
    return {
      text: data.text.trim(),
      confidence: Math.round(data.confidence),
      language,
    };
  } finally {
    await worker.terminate(); 
  }
};