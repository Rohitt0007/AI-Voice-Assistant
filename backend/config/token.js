import jwt from "jsonwebtoken";

const generatoken = (userId) => {
  if (!process.env.JSONWEBTOKEN) {
    throw new Error("JSONWEBTOKEN env variable is missing");
  }
  return jwt.sign({ userId }, process.env.JSONWEBTOKEN, { expiresIn: "7d" });
};

export default generatoken;
