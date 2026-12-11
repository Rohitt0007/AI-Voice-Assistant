import express from "express";
import connectDB from "./config/db.js";
import router from "./Routes/userRoutes.js";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRouter from "./Routes/auth.routes.js";

dotenv.config();

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://ai-voice-assistant-app.netlify.app",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(cookieParser());

app.use("/api", router);
app.use("/api/user", userRouter);

const port = process.env.PORT || 5000;

connectDB();

app.listen(port, () => {
  console.log(`server running on ${port}`);
});
