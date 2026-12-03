import { extractText } from "../utils/ocr.js";
import { translateText } from "../utils/translate.js";

const SUPPORTED = ["en", "hi"];

//POST API
export const scanDocument = async (req, res, next) => {
    try {
        if (!req.file) {
            res.status(400);
            throw new Error("Please upload an image (field name: image)");
        }

        const { text, confidence, language } = await extractText(
            req.file.buffer,
            req.body.language
        );

        if (!text) {
            res.status(422);
            throw new Error("No text found. Please upload a clearer, straight photo.");
        }

        res.status(200).json({ text, confidence, language });
    } catch (err) {
        next(err);
    }
}



export const translate = async (req, res, next) => {
  try {
    const { text, from, to } = req.body;

    if (!text || !text.trim()) {
      res.status(400);
      throw new Error("Text is required");
    }
    if (text.length > 8000) {
      res.status(400);
      throw new Error("Text is too long (max 8000 characters)");
    }
    if (!SUPPORTED.includes(from) || !SUPPORTED.includes(to) || from === to) {
      res.status(400);
      throw new Error('"from" and "to" must be different: "en" or "hi"');
    }

    const translatedText = await translateText(text, from, to);
    res.status(200).json({ translatedText, from, to });
  } catch (err) {
    next(err);
  }
};