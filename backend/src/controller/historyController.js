import mongoose from "mongoose";
import ScanHistory from "../module/ScanHistory.js";

// Used by scanDocument after a successful scan
export const createHistory = async ({
  userId,
  document,
  extractedText,
  language,
  imageUrl,
}) => {
  try {
    return await ScanHistory.create({
      user: userId,
      document,
      extractedText,
      language,
      imageUrl,
    });
  } catch (error) {
    console.error("History Save Error:", error.message);
    throw error;
  }
};

// Old spelling kept so existing imports do not break. Remove after renaming everywhere.
export const createHistry = createHistory;

// POST /api/history
export const addHistory = async (req, res) => {
  try {
    const { document, extractedText, language, imageUrl } = req.body;

    if (!extractedText || !String(extractedText).trim()) {
      return res
        .status(400)
        .json({ success: false, message: "extractedText is required" });
    }

    if (String(extractedText).length > 50000) {
      return res
        .status(400)
        .json({ success: false, message: "extractedText is too long" });
    }

    const history = await createHistory({
      userId: req.user.id,
      document,
      extractedText,
      language,
      imageUrl,
    });

    res.status(201).json({ success: true, message: "History saved", history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/history
export const getHistory = async (req, res) => {
  try {
    const history = await ScanHistory.find({ user: req.user.id })
      .select("-extractedText")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, count: history.length, history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/history/:id
export const getSingleHistory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid history id" });
    }

    const history = await ScanHistory.findOne({ _id: id, user: req.user.id });

    if (!history) {
      return res
        .status(404)
        .json({ success: false, message: "History not found" });
    }

    res.status(200).json({ success: true, history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/history/:id
export const deleteHistory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid history id" });
    }

    const history = await ScanHistory.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!history) {
      return res
        .status(404)
        .json({ success: false, message: "History not found" });
    }

    res
      .status(200)
      .json({ success: true, message: "History deleted successfully", id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};