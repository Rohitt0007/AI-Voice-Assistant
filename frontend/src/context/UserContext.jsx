import axios from "axios";
import React, { createContext, useEffect, useState } from "react";

export const dataContext = createContext();

const UserContext = ({ children }) => {
  const serverUrl = import.meta.env.VITE_SERVER_URL || "http://localhost:8000";

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [backendImage, setBackendImage] = useState(null);
  const [frontImage, setFrontImage] = useState(null);

  const [selectedImage, setSelectImage] = useState(null);
  const [assistantName, setAssistantName] = useState("");

  const [getGeminiResponse, setGetGeminiResponse] = useState("");

  const handleCurrentUser = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/user/current`, {
        withCredentials: true,
      });

      setUserData(result.data);
    } catch (error) {
      setUserData(null);
      console.log(error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleCurrentUser();
  }, []);

  const value = {
    serverUrl,
    userData,
    setUserData,
    loading,

    backendImage,
    setBackendImage,
    frontImage,
    setFrontImage,

    selectedImage,
    setSelectImage,
    assistantName,
    setAssistantName,

    getGeminiResponse,
    setGetGeminiResponse,
  };

  return <dataContext.Provider value={value}>{children}</dataContext.Provider>;
};

export default UserContext;
