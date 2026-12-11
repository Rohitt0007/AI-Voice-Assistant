import express from "express"
import {
  getUser,
  singUp,
  Login,
  Logout,
} from "../controller/userController.js";
import upload from "../middleware/multer.js";

const router = express.Router()

router.get("/user",getUser)
router.post("/signup",upload.single("profileImage"),singUp);
router.post("/login", upload.none(), Login);
router.post("/Logout", Logout);

export default router