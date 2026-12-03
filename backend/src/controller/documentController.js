
import { extractText } from "../utils/ocr.js";
import { translateText } from "../utils/translate.js";
import { createHistry } from "./historyController.js";

const SUPPORTED = ["en", "hi"];

// POST API - Scan Document
export const scanDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error("Please upload an image");
    }

    const { text, confidence, language } = await extractText(
      req.file.buffer,
      req.body.language
    );

    if (!text) {
      res.status(422);
      throw new Error("No text found. Please upload a clearer image.");
    }

    // Save Scan History
    await createHistry({
      userId: req.user.id,
      document: req.file.originalname,
      extractedText: text,
      language: language || req.body.language || "en",
      imageUrl: "",
    });

    res.status(200).json({
      success: true,
      message: "Document scanned and history saved successfully",
      text,
      confidence,
      language,
    });

  } catch (err) {
    next(err);
  }
};


// Translate API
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
