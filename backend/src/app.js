import express from "express";
import authRouter from "./router/authRouter.js";
import notFoundMiddleware from "./middleware/notFoundMiddleware.js";
import errorMiddleare from "./middleware/errorMiddleware.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.use("/api/auth", authRouter);

app.use(errorMiddleare);
app.use(notFoundMiddleware);

export default app;