import React from "react";

// Card ko 3 props milte hain: image, selected, onClick
const Card = ({ image, selected, onClick }) => {
  return (
    <div className={`imageBox ${selected ? "selected" : ""}`} onClick={onClick}>
      {image ? (
        <img src={image} alt="assistant" />
      ) : (
        <span className="plus">+</span>
      )}
    </div>
  );
};

export default Card;
