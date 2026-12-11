import React, { useContext, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { dataContext } from "../context/UserContext";
import Card from "./Card";

import image1 from "../assets/image1.svg";
import image2 from "../assets/image2.svg";
import image3 from "../assets/image3.svg";
import image4 from "../assets/image4.svg";
import image5 from "../assets/image5.svg";

const defaultImages = [image1, image2, image3, image4, image5];

const urlToFile = async (url, fileName) => {
  const response = await axios.get(url, {
    responseType: "blob",
  });

  return new File([response.data], fileName, {
    type: response.data.type,
  });
};

const Customize = () => {
  const navigate = useNavigate();

  const {
    serverUrl,
    setUserData,
    assistantName,
    setAssistantName,
    selectedImage,
    setSelectImage,
  } = useContext(dataContext);

  const [backendImage, setBackendImage] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const file = useRef(null);

  const handleImage = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    setBackendImage(selectedFile);
    setSelectImage(URL.createObjectURL(selectedFile));
  };

  const handleDefaultImage = (img) => {
    setBackendImage(null);
    setSelectImage(img);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    if (!selectedImage) {
      setErr("Please select an image");
      return;
    }

    try {
      setLoading(true);

      const imageFile = backendImage
        ? backendImage
        : await urlToFile(selectedImage, "assistant.svg");

      const formdata = new FormData();

      formdata.append("assistantName", assistantName);
      formdata.append("assistantImage", imageFile);

      const response = await axios.post(
        `${serverUrl}/api/user/update`,
        formdata,
        { withCredentials: true },
      );

      setUserData(response.data);
      navigate("/assistant-profile");
    } catch (error) {
      setErr(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main">
      <form className="form" onSubmit={handleSubmit}>
        <h2>Select your Assistant Image</h2>

        <div className="imageList">
          {defaultImages.map((img, index) => (
            <Card
              key={index}
              image={img}
              selected={selectedImage === img}
              onClick={() => handleDefaultImage(img)}
            />
          ))}

          <Card
            image={backendImage ? selectedImage : null}
            selected={backendImage !== null}
            onClick={() => file.current.click()}
          />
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
          placeholder="Assistant Name"
          value={assistantName}
          onChange={(e) => setAssistantName(e.target.value)}
          required
        />

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Saving..." : "Continue"}
        </button>

        {err && <p className="error">{err}</p>}
      </form>
    </div>
  );
};

export default Customize;
