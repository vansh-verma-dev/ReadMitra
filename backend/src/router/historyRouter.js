import express from "express";
import verifyToken from "../middleware/authMiddleware.js";
import {
  addHistory,
  getHistory,
  getSingleHistory,
  deleteHistory,
} from "../controller/historyController.js";

const router = express.Router();

router.use(verifyToken);

router.post("/", addHistory);
router.get("/", getHistory);
router.get("/:id", getSingleHistory);
router.delete("/:id", deleteHistory);

export default router;