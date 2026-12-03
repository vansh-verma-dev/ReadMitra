import "dotenv/config";  
import express from "express";
import cors from "cors";
import authRouter from "./router/authRouter.js";
import scanRouter from "./router/documents.js";
import notFoundMiddleware from "./middleware/notFoundMiddleware.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import historyRouter from "./router/historyRouter.js"

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ReadMitra API is running",
  });
});

app.use("/api/auth", authRouter);
app.use("/api/documents", scanRouter);
app.use("/api/history", historyRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;