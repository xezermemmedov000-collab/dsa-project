import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import snowImage from "../../assets/img/snow.jpeg";
import "./CampaignSymbol.css";

const CampaignSymbol = ({
  symbol = snowImage,
  text = "Yeni Kampaniya",
  position = "top-right",
  size = "medium",
  animated = true,
  showText = true,
  onClick = null,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const getPositionClasses = () => {
    switch (position) {
      case "top-left":
        return "top-4 left-4";
      case "top-right":
        return "top-4 right-4";
      case "bottom-left":
        return "bottom-4 left-4";
      case "bottom-right":
        return "bottom-4 right-4";
      case "center":
        return "top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2";
      default:
        return "top-4 right-4";
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case "small":
        return "w-16 h-16 text-2xl";
      case "large":
        return "w-24 h-24 text-4xl";
      default:
        return "w-20 h-20 text-3xl";
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className={`fixed z-1 company`}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={onClick}
          style={{ cursor: onClick ? "pointer" : "default" }}
        >
          <motion.div
            className={`campaign-symbol-container ${
              animated ? "animated" : ""
            }`}
            animate={animated && isHovered ? { scale: 1.1 } : { scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            <div className="campaign-symbol">
              {(typeof symbol === "string" && symbol.startsWith("http")) ||
              (typeof symbol === "string" && symbol.includes("/")) ? (
                <img src={symbol} alt="Campaign" className="symbol-image" />
              ) : (
                <span className="symbol-text">{symbol}</span>
              )}
            </div>

            
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CampaignSymbol;
