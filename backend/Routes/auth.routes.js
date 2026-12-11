import express from "express"
import isAuth from "../middleware/isAuth.js"
import upload from "../middleware/multer.js"
import {
  getCurrentUser,
  updateAssistantName,
} from "../controller/getuseController.js";
import { askToAssistant } from "../controller/userController.js";

const userRouter = express.Router()

userRouter.get("/current",isAuth,getCurrentUser);
userRouter.post(
  "/update",
  isAuth,
  upload.single("assistantImage"),
  updateAssistantName,
);

userRouter.post("/asktoassistant",isAuth,askToAssistant)

export default userRouter