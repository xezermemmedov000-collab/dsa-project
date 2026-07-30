import React, { useState, useEffect } from 'react';
import snowImage from '../../assets/img/snow.jpeg';
import './SnowEffect.css';

const SnowEffect = () => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 8000); 

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <div className="snow-container">
      {[...Array(10)].map((_, i) => (
        <div
          key={i}
          className="snowflake"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: 0.2,
            animationDuration: `${Math.random() * 30 + 2}s`,
          }}
        >
          <img 
            src={snowImage} 
            alt="snow" 
            className="snow-image"
            style={{
              width: `${Math.random() * 60 + 5}px`,
              height: `${Math.random() * 60 + 5}px`,
            }}
          />
        </div>
      ))}
    </div>
  );
};

export default SnowEffect;
