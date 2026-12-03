
import ScanHistory from "../module/ScanHistory.js";

//Ceate History
export const createHistry = async ({
  userId,
  document,
  extractedText,
  language,
  imageUrl,
}) => {
  try {
    const history = await ScanHistory.create({
      user: userId,
      document,
      extractedText,
      language,
      imageUrl,
    });

    return history;
  } catch (error) {
    console.error("History Save Error:", error.message);
    throw error;
  }
}


//GetHistory
export const getHistory = async (req, res) => {
  try {
    const history = await ScanHistory.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: history.length,
      history,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
