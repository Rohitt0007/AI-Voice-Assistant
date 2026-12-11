import fs from "fs";
import userModel from "../models/userModel.js";
import generatoken from "../config/token.js";
import bcrypt from "bcrypt";
import uploadOnCloudinary from "../config/cloudnery.js";
import moment from "moment";
import geminiResponse from "../config/gemini.js";

// Netlify (frontend) aur Render (backend) alag domains hain,
// isliye cookie ko secure + sameSite:none chahiye.
const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const removeLocalFile = (path) => {
  try {
    if (path && fs.existsSync(path)) fs.unlinkSync(path);
  } catch (err) {
    console.log("File cleanup error:", err.message);
  }
};

export const getUser = async (req, res) => {
  return res.send("hello Rohit");
};

export const singUp = async (req, res) => {
  try {
    const { name, password } = req.body;
    const email = req.body.email?.toLowerCase().trim();

    if (!name || !email || !password) {
      removeLocalFile(req.file?.path);
      return res.status(400).json({ message: "fill all inputs" });
    }

    const exitUser = await userModel.findOne({ email });

    if (exitUser) {
      removeLocalFile(req.file?.path);
      return res.status(409).json({ message: "User already exits" });
    }

    let profileImage;
    if (req.file) {
      profileImage = await uploadOnCloudinary(req.file.path);
      removeLocalFile(req.file.path);
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      name,
      email,
      password: hashPassword,
      profileImage,
    });

    let token;
    try {
      token = generatoken(user._id);
    } catch (error) {
      console.log("Token error:", error);
      return res.status(500).json({ message: "Token generation failed" });
    }

    res.cookie("token", token, cookieOptions);

    return res.status(201).json({
      message: "User created succesfully",
      name: user.name,
      email: user.email,
      profileImage: user.profileImage,
    });
  } catch (error) {
    console.log("Signup error:", error);
    return res.status(500).json({
      message: "Internal server Problem",
      error: error.message,
    });
  }
};

export const Login = async (req, res) => {
  try {
    const { password } = req.body;
    const email = req.body.email?.toLowerCase().trim();

    if (!email || !password) {
      return res.status(400).json({ message: "Please fill all inputs" });
    }

    const exitUser = await userModel.findOne({ email });

    if (!exitUser) {
      return res.status(404).json({ message: "Sign in first" });
    }

    const match = await bcrypt.compare(password, exitUser.password);

    if (!match) {
      return res.status(400).json({ message: "Incorrect Password" });
    }

    let token;
    try {
      token = generatoken(exitUser._id);
    } catch (error) {
      console.log("Token error:", error);
      return res.status(500).json({ message: "Token generation failed" });
    }

    res.cookie("token", token, cookieOptions);

    const user = await userModel.findById(exitUser._id).select("-password");

    return res.status(200).json(user);
  } catch (error) {
    console.log("Login error:", error);
    return res.status(500).json({
      message: "Internal server Problem",
      error: error.message,
    });
  }
};

export const Logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });

    return res.status(200).json({ message: "logout succesfully" });
  } catch (error) {
    console.log("Logout error:", error);
    return res.status(500).json({
      message: "Internal server Problem",
      error: error.message,
    });
  }
};

export const askToAssistant = async (req, res) => {
  try {
    const { command, assistantName, userName } = req.body;

    if (!command) {
      return res.status(400).json({ message: "Command is required" });
    }

    const gemResult = await geminiResponse(command, assistantName, userName);
    const type = gemResult.type;

    switch (type) {
      case "get_date":
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `Current date is ${moment().format("YYYY-MM-DD")}`,
        });

      case "get_time":
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `Current time is ${moment().format("hh:mm A")}`,
        });

      case "get_day":
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `Today is ${moment().format("dddd")}`,
        });

      case "get_month":
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `Current month is ${moment().format("MMMM")}`,
        });

      case "general":
      case "google_search":
      case "youtube_search":
      case "youtube_play":
      case "calculater_open":
      case "instagram_open":
      case "facebook_open":
      case "weather-show":
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: gemResult.response,
        });

      default:
        return res.json({
          type: "general",
          userInput: command,
          response: "Sorry, I don't understand this command.",
        });
    }
  } catch (error) {
    console.log("Assistant Controller Error:", error.message);

    const status = error.response?.status;

    if (status === 503 || status === 429) {
      return res.status(503).json({
        message:
          "Assistant is busy right now, please try again in a few seconds",
      });
    }

    return res.status(500).json({
      message: "Something went wrong",
      error: error.message,
    });
  }
};
