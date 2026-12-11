import React, { useContext } from "react";
import { dataContext } from "../context/UserContext";


const AssistantProfile = () => {
  const { userData } = useContext(dataContext);

  console.log("User Data:", userData);

  return (
    <div className="assistant-profile">
      {!userData ? (
        <h2>User data nahi mila</h2>
      ) : (
        <>
          <h1>My Assistant</h1>

          {userData.assitantImage ? (
            <img
              src={userData.assitantImage}
              alt="Assistant"
              className="assistant-profile-image"
            />
          ) : (
            <p>Assistant image nahi mili</p>
          )}

          <h2>{userData.assitantName || "Assistant name nahi mila"}</h2>
        </>
      )}
    </div>
  );
};

export default AssistantProfile;
