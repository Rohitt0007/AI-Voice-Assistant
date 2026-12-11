import jwt from "jsonwebtoken";

const generatoken = (id) => {
  let token = jwt.sign({ id }, process.env.JSONWEBTOKEN, { expiresIn: "7d" });
  return token;
};

export default generatoken;
