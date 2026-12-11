import React, { useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { dataContext } from "../context/UserContext";


const Home = () => {
  const { serverUrl } = useContext(dataContext);

  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userText, setUserText] = useState("");
  const [assistantText, setAssistantText] = useState(
    "Hello! How can I help you?",
  );

  const recognitionRef = useRef(null);

  // Voice output
  const speak = (text) => {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1;
    utterance.pitch = 1;

    window.speechSynthesis.speak(utterance);
  };

  // Backend API call
  const handleCommand = async (command) => {
    try {
      setLoading(true);

      const result = await axios.post(
        `${serverUrl}/api/user/asktoassistant`,
        {
          command,
          assistantName: "Assistant",
          userName: "User",
        },
        {
          withCredentials: true,
        }
      );

      const { type, userInput, response } = result.data;

      setAssistantText(response);

      switch (type) {
        case "google_search":
          speak(response);
          window.open(
            `https://www.google.com/search?q=${encodeURIComponent(userInput)}`,
            "_blank",
          );
          break;

        case "youtube_search":
          speak(response);
          window.open(
            `https://www.youtube.com/results?search_query=${encodeURIComponent(userInput)}`,
            "_blank",
          );
          break;

        case "youtube_play":
          speak(response);
          window.open(
            `https://www.youtube.com/results?search_query=${encodeURIComponent(userInput)}`,
            "_blank",
          );
          break;

        case "instagram_open":
          speak(response);
          window.open("https://www.instagram.com", "_blank");
          break;

        case "facebook_open":
          speak(response);
          window.open("https://www.facebook.com", "_blank");
          break;

        case "calculater_open":
          speak(response);
          window.open("https://www.google.com/search?q=calculator", "_blank");
          break;

        case "weather-show":
          speak(response);
          window.open(
            `https://www.google.com/search?q=${encodeURIComponent(userInput + " weather")}`,
            "_blank",
          );
          break;

        default:
          speak(response);
          break;
      }
    } catch (error) {
      console.log(error.response?.data || error.message);
      speak("Sorry, something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Speech recognition setup
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.log("Speech Recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.onresult = (e) => {
      const transcript = e.results[e.results.length - 1][0].transcript.trim();

      console.log("Heard:", transcript);

      setUserText(transcript);

      handleCommand(transcript);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onerror = (e) => {
      console.log("Speech Error:", e.error);
      setListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      window.speechSynthesis.cancel();
    };
  }, []);

  // Start listening
  const startListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported. Please use Chrome.");
      return;
    }

    try {
      recognitionRef.current.start();
      setListening(true);
      setAssistantText("Listening...");
    } catch (error) {
      console.log(error);
    }
  };

  // Stop listening
  const stopListening = () => {
    recognitionRef.current?.stop();
    window.speechSynthesis.cancel();
    setListening(false);
  };

  return (
    <div className="home">
      <div className="assistant-box">
        <h1>My Virtual Assistant</h1>

        <p className="assistant-message">{assistantText}</p>

        <div className="mic-box">
          <button
            className={listening ? "mic-btn active" : "mic-btn"}
            onClick={listening ? stopListening : startListening}
            disabled={loading}
          >
            {listening ? "Stop Listening" : "Start Listening"}
          </button>
        </div>

        <div className="voice-content">
          <p>
            <strong>You:</strong> {userText || "Speak something..."}
          </p>

          <p>
            <strong>Assistant:</strong> {assistantText}
          </p>

          {loading && <p>Processing your command...</p>}
        </div>
      </div>
    </div>
  );
};

export default Home;
