import userModel from "../models/userModel.js";
import generatoken from "../config/token.js";
import bcrypt from "bcrypt";
import uploadOnCloudinary from "../config/cloudnery.js";
import moment from "moment";
import geminiResponse from "../config/gemini.js";

export const getUser = async (req, res) => {
  try {
    return res.send("hello Rohit");
  } catch (error) {
    console.log(error);

    return res.status(400).json({
      message: "There is Problem",
      error: error.message,
    });
  }
};

export const singUp = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "fill all inputs",
      });
    }

    let profileImage;

    if (req.file) {
      profileImage = await uploadOnCloudinary(req.file.path);
    }

    const exitUser = await userModel.findOne({ email: email });

    if (exitUser) {
      return res.status(409).json({
        message: "User already exits",
      });
    }

    let hashPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      name: name,
      email: email,
      password: hashPassword,
      profileImage: profileImage,
    });

    let token;

    try {
      token = generatoken(user._id);
    } catch (error) {
      console.log(error);
    }

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      message: "User created succesfully",
      name: user.name,
      email: user.email,
      profileImage: user.profileImage,
    });
  } catch (error) {
    console.log(error);

    return res.status(400).json({
      message: "Internal server Problem",
      error: error.message,
    });
  }
};

export const Login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please fill all inputs",
      });
    }

    const exitUser = await userModel.findOne({ email: email });

    if (!exitUser) {
      return res.status(404).json({
        message: "Sign in first",
      });
    }

    const match = await bcrypt.compare(password, exitUser.password);

    if (!match) {
      return res.status(400).json({
        message: "Incorrect Password",
      });
    }

    let token;

    try {
      token = generatoken(exitUser._id);
    } catch (error) {
      console.log(error);
    }

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const user = await userModel.findById(exitUser._id).select("-password");

    return res.status(200).json(user);
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal server Problem",
      error: error.message,
    });
  }
};

export const Logout = async (req, res) => {
  try {
    res.clearCookie("token");

    return res.status(200).json({
      message: "logout succesfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(400).json({
      message: "Internal server Problem",
      error: error.message,
    });
  }
};

export const askToAssistant = async (req, res) => {
  try {
    const { command, assistantName, userName } = req.body;

    if (!command) {
      return res.status(400).json({
        message: "Command is required",
      });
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

    // Gemini overloaded / rate limit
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
