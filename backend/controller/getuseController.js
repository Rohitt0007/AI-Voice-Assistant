import fs from "fs";
import User from "../models/userModel.js";
import uploadOnCloudinary from "../config/cloudnery.js";

const removeLocalFile = (path) => {
  try {
    if (path && fs.existsSync(path)) fs.unlinkSync(path);
  } catch (err) {
    console.log("File cleanup error:", err.message);
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.log("Get Current User Error:", error);
    return res.status(500).json({ message: "Failed to get current user" });
  }
};

export const updateAssistantName = async (req, res) => {
  try {
    const { assistantName } = req.body;

    if (!assistantName || !assistantName.trim()) {
      removeLocalFile(req.file?.path);
      return res.status(400).json({ message: "Assistant name is required" });
    }

    if (!req.userId) {
      removeLocalFile(req.file?.path);
      return res.status(401).json({ message: "User authentication required" });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ message: "Please select an assistant image" });
    }

    const assistantImage = await uploadOnCloudinary(req.file.path);
    removeLocalFile(req.file.path);

    if (!assistantImage) {
      return res.status(500).json({ message: "Assistant image upload failed" });
    }

    // NOTE: "assitant" spelling schema se match honi chahiye
    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        assitantName: assistantName.trim(),
        assitantImage: assistantImage,
      },
      { new: true, runValidators: true },
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.log("Update Assistant Error:", error);
    return res.status(500).json({ message: "Failed to update assistant" });
  }
};
