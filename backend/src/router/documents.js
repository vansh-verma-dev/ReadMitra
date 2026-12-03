import express from "express";
import verifyToken from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";
import { scanDocument, translate } from "../controller/documentController.js";

const router = express.Router();

router.post("/scan", verifyToken, upload.single("image"), scanDocument);
router.post("/translate", verifyToken, translate);

export default router;