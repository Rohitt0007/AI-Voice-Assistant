import axios from "axios";
import React, { useContext, useRef, useState } from "react";
import { dataContext } from "../context/UserContext";
import { useNavigate } from "react-router-dom";

export const SignUp = () => {
  const navigate = useNavigate();

  const {
    serverUrl,
    userData,
    setUserData,
    backendImage,
    setBackendImage,
    frontImage,
    setFrontImage,
  } = useContext(dataContext);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const file = useRef(null);

  const handleImage = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    setBackendImage(selectedFile);
    setFrontImage(URL.createObjectURL(selectedFile));
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      const formdata = new FormData();

      formdata.append("name", name);
      formdata.append("email", email);
      formdata.append("password", password);

      if (backendImage) {
        formdata.append("profileImage", backendImage);
      }

      const response = await axios.post(`${serverUrl}/api/signup`, formdata, {
        withCredentials: true,
      });

      setUserData(response.data);
      navigate("/customize");
    } catch (error) {
      setUserData(null);
      setErr(error.response?.data?.message || error.message);
    }
  };

  return (
    <div className="main">
      <form className="form" onSubmit={handleSignUp}>
        <div
          className={`profileImage ${frontImage ? "has-image" : ""}`}
          onClick={() => file.current.click()}
        >
          {frontImage && <img src={frontImage} alt="Profile preview" />}
        </div>

        <input
          type="file"
          accept="image/*"
          ref={file}
          onChange={handleImage}
          hidden
        />

        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button className="btn" type="submit">
          Sign Up
        </button>

        {err && <p className="error">{err}</p>}

        <p className="back">
          Already have an account?{" "}
          <span onClick={() => navigate("/login")}>Login</span>
        </p>
      </form>
    </div>
  );
};
