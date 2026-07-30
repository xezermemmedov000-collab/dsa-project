import { Skeleton } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaChevronUp } from "react-icons/fa";
import styles from "./PracticTable.module.css";
import oneimg from "../../assets/slider/1.png";
import twoimg from "../../assets/slider/2.png";
import threeimg from "../../assets/slider/3.png";
import fourimg from "../../assets/slider/4.png";
import fiveimg from "../../assets/slider/5.png";
import siximg from "../../assets/slider/6.png";
import aiproduct from "../../assets/table/ai_product.png";
import aiimg from "../../assets/table/ai.png";
import deepimg from "../../assets/table/deep.png";
import infraimg from "../../assets/table/ai_infra.png";
import cloud from "../../assets/table/cloud.png";
import datae from "../../assets/table/datae.png";
import karyera from "../../assets/table/karyera.png";
import manager from "../../assets/slider/6.png";

import { useActiveIndex } from "../Context/ActiveIndexContext";

const PracticTable = ({ setDropdown, setPreventOpen, trainings, loading }) => {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const { activeIndex } = useActiveIndex();
  const [expandedTypes, setExpandedTypes] = useState({});
  
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const toggleTypeExpand = (id) => {
    setExpandedTypes((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  useEffect(() => {
    if (trainings?.length) {
      const allExpanded = {};
      trainings.forEach((training) => {
        training.bootcamp_tipi.forEach((info) => {
          allExpanded[info.id] = true;
        });
      });
      setExpandedTypes(allExpanded);
    }
  }, [trainings]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setTimeout(() => {
          setPreventOpen(false);
        }, 50);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setPreventOpen]);

  const trainingImageMap = {
    "Data Analitika Bootcamp": twoimg,
    "Machine Learning Bootcamp": threeimg,
    "Deep Learning Bootcamp": deepimg,
    "Data Engineering Bootcamp": datae,
    "Cloud Computing və Big Data Bootcamp": cloud,
    "AI Product Development": aiproduct,
    "Data Science For Managers": manager,
    "Karyera Xidmətləri": karyera,
  };

  const clickHandler = (telim) => {
    const metinlerId = telim.metinler_ids?.[0];
    if (metinlerId) {
      navigate(`/telim/${metinlerId}`);
      window.scrollTo(0, 0);
      setDropdown(false);
    } else {
      console.warn("Metinler ID bulunamadı:", telim);
    }
  };

  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    setStartX(e.pageX - dropdownRef.current.offsetLeft);
    setScrollLeft(dropdownRef.current.scrollLeft);
    dropdownRef.current.classList.add('dragging');
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
    dropdownRef.current.classList.remove('dragging');
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    dropdownRef.current.classList.remove('dragging');
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - dropdownRef.current.offsetLeft;
    const walk = (x - startX) * 2; 
    dropdownRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleTouchStart = (e) => {
    setIsDragging(true);
    setStartX(e.touches[0].pageX - dropdownRef.current.offsetLeft);
    setScrollLeft(dropdownRef.current.scrollLeft);
    dropdownRef.current.classList.add('dragging');
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.touches[0].pageX - dropdownRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    dropdownRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    dropdownRef.current.classList.remove('dragging');
  };

  const bgColors = [
    "#220f35",
    "#3d1b26",
    "#1c1234",
    "#371028",
    "#1c1234",
    "#261544",
    "#691b30",
    "#221b29",
    "#321d5a",
    "#1c2248",
  ];
  const bgColor = bgColors[activeIndex % bgColors.length];

  const knownOrder = [
    "Data Analitika Bootcamp",
    "Machine Learning Bootcamp",
    "Deep Learning Bootcamp",
    "Data Engineering Bootcamp",
    "Cloud Computing və Big Data Bootcamp",
    "AI Product Development",
    "Data Science For Managers",
    "Karyera Xidmətləri", 
  ];

  const sortedTrainings = [...trainings].sort((a, b) => {
    let ia = knownOrder.indexOf(a.name);
    let ib = knownOrder.indexOf(b.name);
    if (ia === -1) ia = Infinity;
    if (ib === -1) ib = Infinity;
    return ia - ib;
  });

  const dataAnalitika = trainings.find(
    (t) => t.name === "Data Analitika Bootcamp"
  );
  const machineLearning = trainings.find(
    (t) => t.name === "Machine Learning Bootcamp"
  );
  const deepLearning = trainings.find(
    (t) => t.name === "Deep Learning Bootcamp"
  );
  const dataEngineering = trainings.find(
    (t) => t.name === "Data Engineering Bootcamp"
  );
  const cloudComputing = trainings.find(
    (t) => t.name === "Cloud Computing və Big Data Bootcamp"
  );

  const dataScienceCombined = {
    id: "combined-ds",
    name: "Data Science Bootcamp",
    bootcamp_tipi: [],
    isCombined: true,
  };
  const aiCombined = {
    id: "combined-ai",
    name: "AI Bootcamp",
    bootcamp_tipi: [],
    isCombined: true,
  };
  const aiInfraCombined = {
    id: "combined-infra",
    name: "AI Infrastructure Bootcamp",
    bootcamp_tipi: [],
    isCombined: true,
  };

  const itemsToRender = [...sortedTrainings];

  if (dataAnalitika && machineLearning && deepLearning) {
    itemsToRender.push(dataScienceCombined, aiCombined);
  }
  if (dataEngineering && cloudComputing) {
    itemsToRender.push(aiInfraCombined);
  }

  const totalCols = Math.max(6, trainings.length);

  const colMap = {
    "Data Analitika Bootcamp": 1,
    "Machine Learning Bootcamp": 2,
    "Deep Learning Bootcamp": 3,
    "Data Engineering Bootcamp": 4,
    "Cloud Computing və Big Data Bootcamp": 5,
    "AI Product Development": 6,
    "Data Science For Managers": 7,
    "Karyera Xidmətləri": 8,
  };

  let nextCol = 9;

  const getGridClass = (item) => {
    if (item.isCombined) {
      if (item.id === "combined-ai") {
        return "row-start-1 col-start-2 col-span-2";
      }
      if (item.id === "combined-ds") {
        return "row-start-3 col-start-1 col-span-2";
      }
      if (item.id === "combined-infra") {
        return "row-start-3 col-start-4 col-span-2";
      }
      return "";
    } else {
      const col = colMap[item.name];
      if (col) {
        return `row-start-2 col-start-${col} col-span-1`;
      } else {
        const assigned = nextCol;
        nextCol++;
        return `row-start-2 col-start-${assigned} col-span-1`;
      }
    }
  };

  const getCombinedImage = (item) => {
    if (item.id === "combined-ds") return oneimg;
    if (item.id === "combined-ai") return aiimg;
    if (item.id === "combined-infra") return infraimg;
    return null;
  };

  const getCombinedBgColor = (item) => {
    if (item.id === "combined-ai") return "#22bbad";
    if (item.id === "combined-ds") return "#bd9115";
    if (item.id === "combined-infra") return "#ce1857";
    return "";
  };

  return (
    <div
      ref={dropdownRef}
      className="practic__table overflow-y-auto overflow-x-auto max-h-[90vh] absolute top-20 px-6 py-7 rounded-[25px] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 w-[calc(100%-2.5rem)]"
      style={{
        margin: "0 20px",
        position: "absolute",
        background: bgColor,
        borderRadius: "25px",
        border: "1px solid rgba(255, 255, 255, 0.15)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
        zIndex: 999,
        transition: "background 0.6s ease",
        gridTemplateColumns: `repeat(${totalCols}, minmax(260px, 260px))`,
        gridAutoFlow: "column",
        cursor: "grab",
        userSelect: "none",
        scrollbarWidth: "thin",
        scrollbarColor: "#888 #220f35",
      }}
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseLeave}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {loading
        ? [...Array(4)].map((_, index) => (
            <div key={index} className="w-full max-w-[260px]">
              <Skeleton variant="text" width="70%" height={24} />
              <Skeleton variant="text" width="50%" height={20} />
              <Skeleton variant="text" width="100%" height={20} />
              <Skeleton variant="text" width="100%" height={20} />
            </div>
          ))
        : itemsToRender.map((training) => {
            if (training.isCombined) {
              const combinedImg = getCombinedImage(training);
              const combinedBgColor = getCombinedBgColor(training);
              return (
                <div
                  key={training.id}
                  className={`col-span-2 relative flex items-center justify-center ${getGridClass(
                    training
                  )}`}
                >
                  <div
                    className="flex flex-col items-center justify-center p-3 rounded-2xl text-center relative z-10 w-full"
                    style={{
                      background: `linear-gradient(135deg, ${combinedBgColor}, rgba(255,255,255,0.02))`,
                      border: "1px solid rgba(255,255,255,0.2)",
                      minHeight: "60px",
                      maxHeight: "60px",
                      width: "100%",
                    }}
                  >
                    <div className="flex flex-col items-center justify-center">
                      <div className="flex items-center justify-center">
                        {combinedImg && (
                          <img
                            src={combinedImg}
                            alt={training.name}
                            className="w-8 h-8 object-contain mr-2"
                          />
                        )}
                        <h1 className="text-white font-bold text-base">
                          {training.name}
                        </h1>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }
            const trainingImg = trainingImageMap[training.name] || datae;
            return (
              <div
                key={training.id}
                className={`flex flex-col gap-3 p-4 rounded-2xl transition-all hover:scale-[1.03] overflow-hidden ${
                  styles.sidebarScroll
                } ${getGridClass(training)}`}
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
                  minHeight: "330px",
                  maxHeight: "430px",
                  width: "100%",
                  maxWidth: "260px",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                }}
              >
                <div className="flex flex-col gap-3 overflow-y-auto pr-1 h-full">
                  <div
                    className="flex items-center gap-2 text-white px-3 py-2 rounded-xl shadow-md"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)",
                      border: "1px solid rgba(255,255,255,0.25)",
                      backdropFilter: "blur(10px)",
                      WebkitBackdropFilter: "blur(10px)",
                    }}
                  >
                    <img
                      src={trainingImg}
                      alt={training.name}
                      className="w-7 h-7 object-contain"
                    />
                    <h1 className="font-semibold text-[14px]">
                      {training.name}
                    </h1>
                  </div>
                  {training.bootcamp_tipi.map((info) => {
                    const isExpanded = true;
                    return (
                      <div key={info.id} className="flex flex-col gap-1.5">
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              key={`type-${info.id}`}
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: "easeInOut" }}
                              className="flex flex-col gap-1.5"
                            >
                              {info.telimler.length > 0 ? (
                                info.telimler.map((telim) => (
                                  <div
                                    key={telim.id}
                                    onClick={() => clickHandler(telim)}
                                    className="px-3 py-1.5 rounded-lg transition-all hover:scale-[1.03] cursor-pointer"
                                    style={{
                                      background:
                                        "linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.04) 100%)",
                                      border: "1px solid rgba(255,255,255,0.2)",
                                      backdropFilter: "blur(10px)",
                                      WebkitBackdropFilter: "blur(10px)",
                                      color: "#fff",
                                      fontSize: "12px",
                                      fontWeight: "500",
                                      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                                    }}
                                  >
                                    {telim.title}
                                  </div>
                                ))
                              ) : (
                                <></>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
    </div>
  );
};

PracticTable.propTypes = {
  setDropdown: PropTypes.func.isRequired,
  setPreventOpen: PropTypes.func.isRequired,
  trainings: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
};

export default PracticTable;