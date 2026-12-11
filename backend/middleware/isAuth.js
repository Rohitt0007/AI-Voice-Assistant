import jwt from "jsonwebtoken";

const isAuth = (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "Token not found",
      });
    }

    const verifyToken = jwt.verify(token, process.env.JSONWEBTOKEN);

    req.userId = verifyToken.id;

    if (!req.userId) {
      return res.status(401).json({
        message: "User ID not found in token",
      });
    }

    next();
  } catch (error) {
    console.log("Authentication Error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

export default isAuth;
