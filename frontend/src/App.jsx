import React, { useContext } from "react";
import { SignUp } from "./pages/SignUp";
import { Login } from "./pages/Login";
import "./App.css";
import { Navigate, Route, Routes } from "react-router-dom";
import { dataContext } from "./context/UserContext";
import Home from "./pages/Home";
import Customize from "./pages/Customize";
import AssistantProfile from "./pages/AssistantProfile";

function App() {
  const { userData } = useContext(dataContext);

  return (
    <Routes>
      {/* Home Page */}
      <Route
        path="/"
        element={
          userData?.assitantImage && userData?.assitantName ? (
            <Home />
          ) : userData ? (
            <Navigate to="/customize" />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      {/* Signup Page */}
      <Route
        path="/signup"
        element={!userData ? <SignUp /> : <Navigate to="/" />}
      />

      {/* Login Page */}
      <Route
        path="/login"
        element={!userData ? <Login /> : <Navigate to="/" />}
      />

      {/* Customize Page */}
      <Route
        path="/customize"
        element={userData ? <Customize /> : <Navigate to="/login" />}
      />

      {/* Assistant Profile Page */}
      <Route
        path="/assistant-profile"
        element={userData ? <AssistantProfile /> : <Navigate to="/login" />}
      />

      {/* Invalid URL */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
