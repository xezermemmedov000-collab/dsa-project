import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { format, isDate, parse } from "date-fns";
import { az, enUS } from "date-fns/locale";
import { Box, Skeleton } from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaChevronLeft,
  FaChevronRight,
  FaChevronRight as FaToggleRight,
  FaSearch,
} from "react-icons/fa";
import oneimg from "../../assets/slider/1.png";
import twoimg from "../../assets/slider/2.png";
import threeimg from "../../assets/slider/3.png";
import fourimg from "../../assets/slider/4.png";
import fiveimg from "../../assets/slider/5.png";
import siximg from "../../assets/slider/6.png";
import cloud from "../../assets/table/cloud.png";
import datae from "../../assets/table/datae.png";
import background from "../../../public/assets/slider/background.jpg";
import {
  ActiveIndexProvider,
  useActiveIndex,
} from "../Context/ActiveIndexContext";
import styles from "./MainSection.module.css";
import aiimg from "../../assets/table/ai.png";
import deepimg from "../../assets/table/deep.png";
import infraimg from "../../assets/table/ai_infra.png";
import Programs from "../Programs/Programs";
import Review from "../Review/Review";
import CampaignSymbol from "../CampaignSymbol/CampaignSymbol";

const MainSection = () => {
  const { t, i18n } = useTranslation();
  const [startDate, setStartDate] = useState("");
  const [bootcampStartDates, setBootcampStartDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [bootcamps, setBootcamps] = useState([]);
  const [expandedBootcamps, setExpandedBootcamps] = useState({
    "Data Science Bootcamp": true,
  });
  const [expandedTypes, setExpandedTypes] = useState({});
  const sidebarRef = useRef(null);
  const touchStartYRef = useRef(0);
  const [metinler, setMetinler] = useState({});
  const BASE_URL = import.meta.env.VITE_API_URL;
  const [position, setPosition] = useState({ x: 40, y: `25%` });
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const slugify = (text) =>
    text
      .toLowerCase()
      .trim()
      .replace(/[\s\W-]+/g, "-");

  const handleMouseDown = (e) => {
    setDragging(true);
    const rect = sidebarRef.current.getBoundingClientRect();
    setOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;
    const container = sidebarRef.current.parentElement.getBoundingClientRect();
    const newX = e.clientX - container.left - offset.x;
    const newY = e.clientY - container.top - offset.y;
    const maxX = container.width - rectWidth();
    const maxY = container.height - rectHeight();
    setPosition({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY)),
    });
  };

  const handleMouseUp = () => setDragging(false);

  const handleTouchStart = (e) => {
    setDragging(true);
    const rect = sidebarRef.current.getBoundingClientRect();
    setOffset({
      x: e.touches[0].clientX - rect.left,
      y: e.touches[0].clientY - rect.top,
    });
  };

  const handleTouchMove = (e) => {
    if (!dragging) return;
    const container = sidebarRef.current.parentElement.getBoundingClientRect();
    const newX = e.touches[0].clientX - container.left - offset.x;
    const newY = e.touches[0].clientY - container.top - offset.y;
    const maxX = container.width - rectWidth();
    const maxY = container.height - rectHeight();
    setPosition({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY)),
    });
  };

  const rectWidth = () => (menuOpen ? 295 : 75);
  const rectHeight = () => (menuOpen ? 495 : 370);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("touchmove", handleTouchMove);
    window.addEventListener("touchend", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleMouseUp);
    };
  }, [dragging]);

  const slides = [
    {
      title: "Data Science Bootcamp",
      heading: "Data Scientist Olmaq?",
      bg: "linear-gradient(252.44deg, #b71f55 1%, #1c1235 88.31%)",
      img: oneimg,
      parent: null,
    },
    {
      title: "Data Analitika Bootcamp",
      heading: "Data Analitik olmaq?",
      bg: "linear-gradient(252.44deg, #ffcc06 1%, #5a2e11 88.31%)",
      img: twoimg,
      parent: "Data Science Bootcamp",
    },
    {
      title: "Machine Learning Bootcamp",
      heading: "Machine Learning Mühəndisi olmaq?",
      bg: "linear-gradient(252.44deg, #29bbac 1%, #0b1630 88.31%)",
      img: threeimg,
      parent: "Data Science Bootcamp",
    },
    {
      title: "AI Bootcamp",
      heading: "Suni İntellekt Mühəndisi olmaq?",
      bg: "linear-gradient(252.44deg, #ed2024 1%, #4c1214 88.31%)",
      img: aiimg,
      parent: null,
    },
    {
      title: "Machine Learning Bootcamp",
      heading: "Machine Learning Mühəndisi olmaq?",
      bg: "linear-gradient(252.44deg, #1E88E5 1%, #0D1B3E 88.31%)",
      img: threeimg,
      parent: "AI Bootcamp",
    },
    {
      title: "Deep Learning Bootcamp",
      heading: "Deep Learning Mühəndisi olmaq?",
      bg: "linear-gradient(252.44deg, #a485bd 1%, #221a57 88.31%)",
      img: deepimg,
      parent: "AI Bootcamp",
    },
    {
      title: "AI Infrastructure Bootcamp",
      heading: "AI Architect Ol!",
      bg: "linear-gradient(252.44deg, #f47524 1%, #c32d26 88.31%)",
      img: infraimg,
      parent: null,
    },
    {
      title: "Data Engineering Bootcamp",
      heading: "Data Mühəndisi olmaq?",
      bg: "linear-gradient(252.44deg, #b5d334 1%, #1b2d17 88.31%)",
      img: datae,
      parent: "AI Infrastructure Bootcamp",
    },
    {
      title: "Cloud Computing və Big Data Bootcamp",
      heading: "Big Data Mühəndisi olmaq?",
      bg: "linear-gradient(252.44deg, #3abfef 1%, #402e8b 88.31%)",
      img: cloud,
      parent: "AI Infrastructure Bootcamp",
    },
    {
      title: "Data Science for Managers",
      heading: "Data Rəhbəri olmaq?",
      bg: "linear-gradient(252.44deg, #02BEAD 1%, #013357 88.31%)",
      img: siximg,
      parent: null,
    },
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      setMenuOpen(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const { activeIndex, setActiveIndex } = useActiveIndex();

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  useEffect(() => {
    const fetchMetinler = async () => {
      try {
        const res = await fetch(`${BASE_URL}/metinler/`);
        const data = await res.json();
        const map = {};
        (data.results || data).forEach((m) => {
          map[m.id] = m;
        });
        setMetinler(map);
      } catch (err) {
        console.error("Metinler fetch error:", err);
      }
    };
    fetchMetinler();
  }, [BASE_URL]);

  const staticBootcampDates = {
    "data science bootcamp": "25 Oktyabr 2025",
    "data analitika bootcamp": "25 Oktyabr 2025",
    "machine learning bootcamp": "22 Noyabr 2025",
    "ai bootcamp": "22 Noyabr 2025",
    "deep learning bootcamp": "17 Yanvar 2025",
    "ai infrastructure bootcamp": "20 Dekabr 2025",
    "data engineering bootcamp": "20 Dekabr 2025",
    "cloud computing və big data bootcamp": "14 Fevral 2025",
    "data science for managers": "25 Oktyabr 2025",
  };

  useEffect(() => {
    const fetchTrainings = async () => {
      setLoading(true);
      try {
        const data = await fetch(`${BASE_URL}/metinler/`);
        const result = await data.json();

        setBootcampStartDates(staticBootcampDates);

        const training = (result.results || result).find(
          (t) => t.title === "Data Science üçün Python Proqramlaşdırma"
        );
        if (training?.sessiyalar?.[0]?.date) {
          const parsedDate = parse(
            training.sessiyalar[0].date,
            "yyyy-MM-dd",
            new Date()
          );
          if (isDate(parsedDate)) {
            const locale = i18n.language === "az" ? az : enUS;
            const formattedDate = format(parsedDate, "d MMMM yyyy", { locale });
            setStartDate(formattedDate);
          }
        }
      } catch (err) {
        console.error("Error:", err);
      }
      setLoading(false);
    };
    fetchTrainings();
  }, [BASE_URL, i18n.language]);

  useEffect(() => {
    const interval = setInterval(() => {
      handleNext();
    }, 5000);
    return () => clearInterval(interval);
  }, [activeIndex]);

  useEffect(() => {
    const fetchBootcamps = async () => {
      try {
        const res = await fetch(`${BASE_URL}/bootcamps/`);
        const data = await res.json();
        setBootcamps(Array.isArray(data.results || data) ? (data.results || data) : []);
      } catch (err) {
        console.error("Bootcamps fetch error:", err);
        setBootcamps([]);
      }
    };
    fetchBootcamps();
  }, [BASE_URL]);

  const toggleBootcampExpand = (key) => {
    setExpandedBootcamps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleTypeExpand = (id) => {
    setExpandedTypes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getBootcampForSlide = (slideTitle) => {
    if (!bootcamps?.length) return null;
    if (slideTitle.toLowerCase() === "data science bootcamp") {
      const analitika = bootcamps.find(
        (b) =>
          (b.name || b.title || "").toLowerCase() === "data analitika bootcamp"
      );
      const ml = bootcamps.find(
        (b) =>
          (b.name || b.title || "").toLowerCase() ===
          "machine learning bootcamp"
      );
      return {
        name: "Data Science Bootcamp",
        bootcamp_tipi: [
          {
            id: "analitika",
            name: "Data Analitika Bootcamp",
            telimler:
              analitika?.bootcamp_tipi?.flatMap((t) => t.telimler) || [],
            image: twoimg,
          },
          {
            id: "ml",
            name: "Machine Learning Bootcamp",
            telimler: ml?.bootcamp_tipi?.flatMap((t) => t.telimler) || [],
            image: threeimg,
          },
        ],
      };
    }
    if (slideTitle.toLowerCase() === "ai bootcamp") {
      const ml = bootcamps.find(
        (b) =>
          (b.name || b.title || "").toLowerCase() ===
          "machine learning bootcamp"
      );
      const dl = bootcamps.find(
        (b) =>
          (b.name || b.title || "").toLowerCase() === "deep learning bootcamp"
      );
      return {
        name: "AI Bootcamp",
        bootcamp_tipi: [
          {
            id: "ml",
            name: "Machine Learning Bootcamp",
            telimler: ml?.bootcamp_tipi?.flatMap((t) => t.telimler) || [],
            image: threeimg,
          },
          {
            id: "dl",
            name: "Deep Learning Bootcamp",
            telimler: dl?.bootcamp_tipi?.flatMap((t) => t.telimler) || [],
            image: deepimg,
          },
        ],
      };
    }
    if (slideTitle.toLowerCase() === "ai infrastructure bootcamp") {
      const de = bootcamps.find(
        (b) =>
          (b.name || b.title || "").toLowerCase() ===
          "data engineering bootcamp"
      );
      const cc = bootcamps.find(
        (b) =>
          (b.name || b.title || "").toLowerCase() ===
          "cloud computing və big data bootcamp"
      );
      return {
        name: "AI Infrastructure Bootcamp",
        bootcamp_tipi: [
          {
            id: "de",
            name: "Data Engineering Bootcamp",
            telimler: de?.bootcamp_tipi?.flatMap((t) => t.telimler) || [],
            image: datae,
          },
          {
            id: "cc",
            name: "Cloud Computing və Big Data Bootcamp",
            telimler: cc?.bootcamp_tipi?.flatMap((t) => t.telimler) || [],
            image: cloud,
          },
        ],
      };
    }
    if (slideTitle.toLowerCase() === "data analitika bootcamp") {
      const analitika = bootcamps.find(
        (b) =>
          (b.name || b.title || "").toLowerCase() === "data analitika bootcamp"
      );
      return {
        name: "Data Analitika Bootcamp",
        bootcamp_tipi:
          Array.isArray(analitika?.bootcamp_tipi) ? analitika.bootcamp_tipi.map((t) => ({ ...t, image: twoimg })) : [],
        parent: "Data Science Bootcamp",
      };
    }
    if (slideTitle.toLowerCase() === "machine learning bootcamp") {
      const ml = bootcamps.find(
        (b) =>
          (b.name || b.title || "").toLowerCase() ===
          "machine learning bootcamp"
      );
      const parent = slides.find(
        (s) => s.title === "Data Science Bootcamp" && !s.parent
      )
        ? "Data Science Bootcamp"
        : "AI Bootcamp";
      return {
        name: "Machine Learning Bootcamp",
        bootcamp_tipi:
          Array.isArray(ml?.bootcamp_tipi) ? ml.bootcamp_tipi.map((t) => ({ ...t, image: threeimg })) : [],
        parent,
      };
    }
    if (slideTitle.toLowerCase() === "deep learning bootcamp") {
      const dl = bootcamps.find(
        (b) =>
          (b.name || b.title || "").toLowerCase() === "deep learning bootcamp"
      );
      return {
        name: "Deep Learning Bootcamp",
        bootcamp_tipi:
          Array.isArray(dl?.bootcamp_tipi) ? dl.bootcamp_tipi.map((t) => ({ ...t, image: deepimg })) : [],
        parent: "AI Bootcamp",
      };
    }
    if (slideTitle.toLowerCase() === "data engineering bootcamp") {
      const de = bootcamps.find(
        (b) =>
          (b.name || b.title || "").toLowerCase() ===
          "data engineering bootcamp"
      );
      return {
        name: "Data Engineering Bootcamp",
        bootcamp_tipi:
          Array.isArray(de?.bootcamp_tipi) ? de.bootcamp_tipi.map((t) => ({ ...t, image: datae })) : [],
        parent: "AI Infrastructure Bootcamp",
      };
    }
    if (slideTitle.toLowerCase() === "cloud computing və big data bootcamp") {
      const cc = bootcamps.find(
        (b) =>
          (b.name || b.title || "").toLowerCase() ===
          "cloud computing və big data bootcamp"
      );
      return {
        name: "Cloud Computing və Big Data Bootcamp",
        bootcamp_tipi:
          Array.isArray(cc?.bootcamp_tipi) ? cc.bootcamp_tipi.map((t) => ({ ...t, image: cloud })) : [],
        parent: "AI Infrastructure Bootcamp",
      };
    }
    return null;
  };

  const highlightMatch = (text, query) => {
    if (!query || !text) return text;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(${escaped})`, "gi");
    return text.replace(
      regex,
      '<mark style="background:#ffca05;color:black;font-weight:bold;">$1</mark>'
    );
  };

  const handleSidebarWheel = (e) => {
    const el = sidebarRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) return;
    e.preventDefault();
    e.stopPropagation();
    const next = Math.max(0, Math.min(el.scrollTop + e.deltaY, max));
    el.scrollTop = next;
  };

  const handleSidebarTouchStart = (e) => {
    if (e.touches && e.touches[0]) {
      touchStartYRef.current = e.touches[0].clientY;
    }
  };

  const handleSidebarTouchMove = (e) => {
    const el = sidebarRef.current;
    if (!el || !(e.touches && e.touches[0])) return;
    const currentY = e.touches[0].clientY;
    const delta = touchStartYRef.current - currentY;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) return;
    e.preventDefault();
    e.stopPropagation();
    const next = Math.max(0, Math.min(el.scrollTop + delta, max));
    el.scrollTop = next;
    touchStartYRef.current = currentY;
  };

  const matchesSearch = (slide, q) => {
    const s = (q || "").trim().toLowerCase();
    if (!s) return true;
    if (slide.title?.toLowerCase().includes(s)) return true;
    if (slide.heading?.toLowerCase().includes(s)) return true;
    const bc = getBootcampForSlide(slide.title);
    if (!bc) return false;
    if ((bc.name || bc.title || "").toString().toLowerCase().includes(s))
      return true;
    if ((bc.description || "").toString().toLowerCase().includes(s))
      return true;
    const types = bc.bootcamp_tipi || [];
    for (const type of types) {
      if ((type.name || "").toString().toLowerCase().includes(s)) return true;
      if ((type.description || "").toString().toLowerCase().includes(s))
        return true;
      const telimler = type.telimler || [];
      for (const tel of telimler) {
        if ((tel.title || tel.name || "").toString().toLowerCase().includes(s))
          return true;
        if ((tel.description || "").toString().toLowerCase().includes(s))
          return true;
      }
    }
    return false;
  };

  const handleSearchChange = (val) => {
    const q = (val || "").trim().toLowerCase();
    setSearchQuery(val);
    if (!menuOpen) setMenuOpen(true);
    if (!q) {
      setExpandedBootcamps({ "Data Science Bootcamp": true });
      setExpandedTypes({});
      setActiveIndex(
        slides.findIndex((s) => s.title === "Data Science Bootcamp")
      );
      return;
    }
    const newExpandedBootcamps = {};
    const newExpandedTypes = {};
    slides.forEach((slide) => {
      const bc = getBootcampForSlide(slide.title);
      let bootcampMatched = false;
      if (
        slide.title?.toLowerCase().includes(q) ||
        slide.heading?.toLowerCase().includes(q)
      ) {
        bootcampMatched = true;
      }
      if (bc) {
        const bcName = (bc.name || bc.title || "").toString().toLowerCase();
        const bcDesc = (bc.description || "").toString().toLowerCase();
        if (bcName.includes(q) || bcDesc.includes(q)) {
          bootcampMatched = true;
        }
        const types = bc.bootcamp_tipi || [];
        types.forEach((type) => {
          let typeMatched = false;
          const typeName = (type.name || "").toString().toLowerCase();
          const typeDesc = (type.description || "").toString().toLowerCase();
          if (typeName.includes(q) || typeDesc.includes(q)) {
            typeMatched = true;
          }
          const telimler = type.telimler || [];
          for (const tel of telimler) {
            const tTitle = (tel.title || tel.name || "")
              .toString()
              .toLowerCase();
            const tDesc = (tel.description || "").toString().toLowerCase();
            if (tTitle.includes(q) || tDesc.includes(q)) {
              typeMatched = true;
            }
          }
          if (typeMatched && type.id != null) {
            newExpandedTypes[type.id] = true;
            bootcampMatched = true;
          }
        });
      }
      if (bootcampMatched) {
        const key = slide.parent || slide.title || "";
        if (key) newExpandedBootcamps[key] = true;
      }
    });
    setExpandedBootcamps(newExpandedBootcamps);
    setExpandedTypes(newExpandedTypes);
    const firstMatchingSlide = slides.find((slide) => matchesSearch(slide, q));
    if (firstMatchingSlide) {
      const idx = slides.findIndex(
        (s) => s.title.toLowerCase() === firstMatchingSlide.title.toLowerCase()
      );
      if (idx >= 0) setActiveIndex(idx);
    }
  };

  const title = slides[activeIndex].title;
  const titleParts = title.split(" ");
  const lastWord = titleParts.pop();
  const mainTitle = titleParts.join(" ");
  const bottomText =
    lastWord.toLowerCase() === "bootcamp" ? "Bootcamp" : lastWord;

  const filteredSlides = slides.filter((slide) =>
    matchesSearch(slide, searchQuery)
  );
  const parentSlides = slides.filter((slide) => !slide.parent);
  const getSubSlides = (parentTitle) =>
    slides.filter((slide) => slide.parent === parentTitle);

  // Function to get the start date for the current slide
  const getCurrentSlideStartDate = () => {
    const currentSlide = slides[activeIndex];
    if (!currentSlide) return startDate; // fallback to default

    const slideTitle = currentSlide.title.toLowerCase();

    // Check if we have a specific start date for this bootcamp
    if (bootcampStartDates[slideTitle]) {
      return bootcampStartDates[slideTitle];
    }

    // For parent bootcamps, try to find start dates from their children
    if (!currentSlide.parent) {
      const childSlides = slides.filter(
        (slide) => slide.parent === currentSlide.title
      );
      let earliestChildDate = null;

      childSlides.forEach((child) => {
        const childDate = bootcampStartDates[child.title.toLowerCase()];
        if (childDate) {
          // For static dates, we can't easily parse and compare, so just return the first child date
          if (!earliestChildDate) {
            earliestChildDate = childDate;
          }
        }
      });

      if (earliestChildDate) {
        return earliestChildDate;
      }
    }

    // Fallback to default startDate
    return startDate;
  };

  return (
    <>
      <motion.section
        id="main"
        className="selection:bg-transparent selection:text-white relative h-[100vh] mx-auto flex flex-col overflow-x-hidden bg-cover bg-center"
        style={{
          backgroundImage: `url(${background})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
      >
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ background: slides[activeIndex].bg }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
          style={{ opacity: 0.5 }}
        ></motion.div>
        <div className="relative z-10 px-4 h-[100vh] flex items-center justify-center">
          <div className="flex items-center justify-end h-full w-full max-w-[1440px] relative">
            <div
              className={`text-white pt-5 pb-5 pb-4 flex flex-col gap-4 justify-start transition-all duration-500 ease-in-out ${
                menuOpen ? "w-[295px]" : "w-[75px]"
              } ${styles.sidebarScroll} ${styles.sidebarContainer}`}
              style={{
                position: "absolute",
                top: position.y,
                left: position.x,
                width: menuOpen ? "295px" : "75px",
                height: rectHeight(),
                background:
                  "linear-gradient(135deg, rgba(183, 27, 84, 0.2) 0%, rgba(28, 18, 53, 0.15) 100%)",
                backdropFilter: "blur(15px)",
                borderRadius: "20px",
                border: "1px solid rgba(255, 255, 255, 0.15)",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
                cursor: "move",
                transition: dragging ? "none" : "all 0.3s ease",
                zIndex: 100,
              }}
              ref={sidebarRef}
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
              onWheel={handleSidebarWheel}
              onWheelCapture={handleSidebarWheel}
              onTouchMove={handleSidebarTouchMove}
            >
              <div className="flex flex-col items-start px-3">
                <div className="flex items-center gap-2 pl-1 mb-5">
                  <div
                    className="border-[3px] border-white rounded-full w-8 h-8 flex items-center justify-center bg-transparent cursor-pointer"
                    onClick={toggleMenu}
                  >
                    <FaToggleRight
                      className="text-white transition-transform duration-500 ease-in-out"
                      style={{
                        transform: menuOpen ? "rotate(90deg)" : "rotate(0deg)",
                      }}
                    />
                  </div>
                  <span
                    className={`text-white font-semibold transition-all duration-500 ease-in-out ${
                      menuOpen
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-4"
                    }`}
                    style={{ whiteSpace: "nowrap", overflow: "hidden" }}
                  >
                    Bootcamplar
                  </span>
                </div>
                <div className="relative mb-2 w-full">
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onClick={() => setMenuOpen(true)}
                    className={`w-full px-10 py-2 bg-transparent border border-white rounded-full text-white placeholder-gray-300 focus:outline-none transition-all duration-500 ease-in-out ${
                      menuOpen
                        ? "w-full opacity-100 scale-100"
                        : "w-10 opacity-0 scale-95"
                    }`}
                  />
                  <FaSearch
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white"
                    style={{ zIndex: 10 }}
                  />
                </div>
              </div>
              <ul
                className="space-y-3 transition-all duration-500 ease-in-out"
                style={{
                  marginLeft: "0",
                  overflowY: "auto",
                  overflowX: "hidden",
                  flexDirection: "column",
                  display: "flex",
                  gap: "0px",
                  height: "100%",
                  alignItems: "flex-start",
                  width: "100%",
                }}
              >
                {parentSlides
                  .filter((slide) => matchesSearch(slide, searchQuery))
                  .map((slide, index) => {
                    const slideIndex = slides.findIndex(
                      (s) => s.title === slide.title
                    );
                    const bc = getBootcampForSlide(slide.title);
                    const types = bc?.bootcamp_tipi || [];
                    const isExpanded = !!expandedBootcamps[slide.title];
                    const isActive =
                      activeIndex === slideIndex ||
                      slides[activeIndex].parent === slide.title;
                    return (
                      <li
                        key={index}
                        className="w-full"
                        style={{ listStyle: "none" }}
                      >
                        <div
                          onClick={() => {
                            setActiveIndex(slideIndex);
                          }}
                          className={`cursor-pointer px-4 py-2 text-sm font-semibold transition-all duration-300 ml-2 ${
                            isActive ? "" : "hover:bg-white/10"
                          } flex items-center gap-2 ${
                            menuOpen ? "w-full" : "w-[55px]"
                          }`}
                          style={{
                            width: menuOpen ? "94%" : "55px",
                            background: isActive
                              ? "linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%)"
                              : "linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)",
                            backdropFilter: isActive
                              ? "blur(12px)"
                              : "blur(8px)",
                            WebkitBackdropFilter: isActive
                              ? "blur(12px)"
                              : "blur(8px)",
                            border: isActive
                              ? "1px solid rgba(255, 255, 255, 0.25)"
                              : "1px solid rgba(255, 255, 255, 0.08)",
                            borderRadius: "16px",
                            alignItems: "center",
                            overflow: "hidden",
                            transform: isActive ? "scale(1.02)" : "scale(1)",
                            transition: "all 0.3s ease-in-out",
                            boxShadow: isActive
                              ? "0 4px 20px rgba(255, 255, 255, 0.1)"
                              : "0 2px 8px rgba(0, 0, 0, 0.1)",
                          }}
                        >
                          <img
                            src={slide.img}
                            alt={slide.title}
                            className="w-6 h-6 flex-shrink-0"
                          />
                          <span
                            className={`transition-all duration-500 ease-in-out ${
                              menuOpen
                                ? "opacity-100 translate-x-0"
                                : "opacity-0 -translate-x-4"
                            }`}
                            style={{
                              fontSize: "12px",
                              whiteSpace: menuOpen ? "normal" : "nowrap",
                              overflow: "hidden",
                              lineHeight: "1.2",
                              maxWidth: menuOpen ? "153px" : "100%",
                            }}
                          >
                            {slide.title}
                          </span>
                          {menuOpen && types?.length > 0 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleBootcampExpand(slide.title);
                              }}
                              className="ml-auto p-1 rounded-full hover:bg-white/10 transition-colors"
                              aria-label="toggle-bootcamp"
                            >
                              <FaChevronRight
                                className="text-white transition-transform duration-300"
                                style={{
                                  transform: isExpanded
                                    ? "rotate(90deg)"
                                    : "rotate(0deg)",
                                }}
                              />
                            </button>
                          )}
                        </div>
                        <AnimatePresence>
                          {menuOpen && isExpanded && types?.length > 0 && (
                            <motion.ul
                              key={`types-${slide.title}`}
                              className="mt-2 ml-6 mr-2 space-y-2"
                              style={{ width: "90%" }}
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: "easeInOut" }}
                            >
                              {types
                                .slice()
                                .sort(
                                  (a, b) => (a?.order || 0) - (b?.order || 0)
                                )
                                .map((type) => {
                                  const typeSlideIndex = slides.findIndex(
                                    (s) => s.title === type.name
                                  );
                                  return (
                                    <li key={type.id} className="w-full">
                                      <div
                                        onClick={() => {
                                          if (typeSlideIndex >= 0)
                                            setActiveIndex(typeSlideIndex);
                                        }}
                                        className="flex items-center gap-2 px-3 py-2 rounded-[12px] cursor-pointer"
                                        style={{
                                          background:
                                            activeIndex === typeSlideIndex
                                              ? "linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%)"
                                              : "linear-gradient(135deg, rgba(255, 255, 255, 0.10) 0%, rgba(255, 255, 255, 0.04) 100%)",
                                          border:
                                            activeIndex === typeSlideIndex
                                              ? "1px solid rgba(255, 255, 255, 0.25)"
                                              : "1px solid rgba(255, 255, 255, 0.12)",
                                        }}
                                      >
                                        {type.image && (
                                          <img
                                            src={type.image}
                                            alt={type.name}
                                            className="w-5 h-5 rounded-full object-cover flex-shrink-0"
                                          />
                                        )}
                                        <span
                                          className="text-xs font-semibold"
                                          dangerouslySetInnerHTML={{
                                            __html: highlightMatch(
                                              type.name,
                                              searchQuery
                                            ),
                                          }}
                                        />
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            toggleTypeExpand(type.id);
                                          }}
                                          className="ml-auto p-1 rounded-full hover:bg-white/10 transition-colors"
                                          aria-label="toggle-type"
                                        >
                                          <FaChevronRight
                                            className="text-white transition-transform duration-300"
                                            style={{
                                              transform: expandedTypes[type.id]
                                                ? "rotate(90deg)"
                                                : "rotate(0deg)",
                                            }}
                                          />
                                        </button>
                                      </div>
                                      <AnimatePresence>
                                        {expandedTypes[type.id] && (
                                          <motion.ul
                                            key={`telimler-${type.id}`}
                                            className="mt-2 ml-4 space-y-2"
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{
                                              height: "auto",
                                              opacity: 1,
                                            }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{
                                              duration: 0.25,
                                              ease: "easeInOut",
                                            }}
                                          >
                                            {(type.telimler || [])
                                              .slice()
                                              .sort(
                                                (a, b) =>
                                                  (a?.order || 0) -
                                                  (b?.order || 0)
                                              )
                                              .map((telim) => (
                                                <li key={telim.id}>
                                                  <Link
                                                    to={`/telim/${
                                                      telim.metinler_ids?.[0] ||
                                                      telim.id
                                                    }`}
                                                    className="flex items-center gap-2 px-3 py-2 rounded-full text-xs text-white no-underline"
                                                    style={{
                                                      background:
                                                        "linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)",
                                                      border:
                                                        "1px solid rgba(255,255,255,0.15)",
                                                    }}
                                                  >
                                                    {telim.image && (
                                                      <img
                                                        src={telim.image}
                                                        alt={telim.title}
                                                        className="w-5 h-5 rounded-full object-cover flex-shrink-0"
                                                      />
                                                    )}
                                                    <span
                                                      dangerouslySetInnerHTML={{
                                                        __html: highlightMatch(
                                                          telim.title,
                                                          searchQuery
                                                        ),
                                                      }}
                                                    />
                                                  </Link>
                                                </li>
                                              ))}
                                          </motion.ul>
                                        )}
                                      </AnimatePresence>
                                    </li>
                                  );
                                })}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  })}
              </ul>
            </div>
            <div className="flex flex-col items-center justify-center h-full w-full max-w-[900px]">
              <motion.div
                key={activeIndex}
                className={`text-white flex flex-col items-center justify-center w-full h-full px-4 text-center relative overflow-x-hidden ${styles.mainContent}`}
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.7, ease: "easeInOut" }}
              >
                <h1
                  className={`font-light text-[5vw] lg:text-[54px] xl:text-[60px] leading-snug ${styles.mainTitle}`}
                >
                  {slides[activeIndex].title === "AI Development Bootcamp" ||
                  slides[activeIndex].title === "Data Analitika Bootcamp" ||
                  slides[activeIndex].title === "Machine Learning Bootcamp" ||
                  slides[activeIndex].title === "Deep Learning Bootcamp" ||
                  slides[activeIndex].title === "Data Engineering Bootcamp" ||
                  slides[activeIndex].title ===
                    "Cloud Computing və Big Data Bootcamp"
                    ? t("data_analytics_time")
                    : slides[activeIndex].title === "Data Science for Managers"
                    ? t("bootcamp_title_me")
                    : t("bootcamp_title")}
                </h1>
                <h2
                  className={`text-nowrap text-[6vw] lg:text-[54px] xl:text-[30px] font-bold ${styles.mainHeading}`}
                >
                  {slides[activeIndex].heading}
                </h2>
                <div className="max-w-[950px] mx-auto px-4 max-xs:hidden">
                  {slides[activeIndex].img && (
                    <img
                      src={slides[activeIndex].img}
                      alt={slides[activeIndex].title}
                      className="absolute hidden md:block xl:right-[10.5%] lg:right-10 right-[16.5%] bottom-[40%] max-md:bottom-[45%] lg:w-[235px] md:w-[135px] max-md:w-[115px] max-w-[40%] translate-y-1/4"
                      style={{ objectFit: "contain", zIndex: 20 }}
                    />
                  )}
                </div>
                <motion.div
                  className={`bg-[#1e092880] rounded-[10px] flex flex-col items-center p-4 my-4 relative z-10 ${styles.infoBox}`}
                  style={{
                    width: "540px",
                    height: "215px",
                    minWidth: "320px",
                    minHeight: "150px",
                    justifyContent: "center",
                  }}
                  initial={{ opacity: 0, y: 100 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.7 }}
                  viewport={{ once: true }}
                >
                  <span
                    className={`text-[#ffca05] text-[10px] lg:text-[18px] xl:text-[20px] font-light leading-3 ${styles.infoBoxTitle}`}
                  >
                    {mainTitle}
                  </span>
                  <h3
                    className={`text-[#ffca05] text-[20px] lg:text-[36px] xl:text-[40px] uppercase font-extrabold ${styles.infoBoxSubtitle}`}
                  >
                    {bottomText}
                  </h3>
                  {loading ? (
                    <Box sx={{ width: 200 }}>
                      <Skeleton
                        animation="wave"
                        sx={{ backgroundColor: "#e0e0e0", height: 50 }}
                      />
                    </Box>
                  ) : (
                    <span
                      className={`text-[16px] font-semibold lg:text-[27px] md:text-[30px] ${styles.infoBoxDate}`}
                    >
                      {getCurrentSlideStartDate()}
                    </span>
                  )}
                </motion.div>
                <motion.span
                  className={`font-normal text-[10px] md:text-[20px] w-[90%] md:w-[60%] lg:w-[50%] xl:w-[40%] mb-4 ${styles.description}`}
                  initial={{ opacity: 0, y: 100 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.7 }}
                  viewport={{ once: true }}
                >
                  {t("bootcamp_description")}
                </motion.span>
                <motion.div
                  className={`flex flex-wrap items-center justify-center gap-5 w-full ${styles.buttonGroup}`}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 2 }}
                  viewport={{ once: true }}
                >
                  <Link
                    to={"/muraciet"}
                    className={`bg-[#2baaaa] hover:bg-transparent hover:border-none border border-[#2baaaa] transition-all duration-300 rounded-[24px] text-[2vw] md:text-[16px] py-3 px-6 min-w-[150px] max-w-[270px] ${styles.button}`}
                  >
                    {t("apply_now")}
                  </Link>
                  <Link
                    to={`/program/${slugify(slides[activeIndex].title)}`}
                    className={`bg-[#2baaaa] hover:bg-transparent hover:border-none border border-[#2baaaa] transition-all duration-300 rounded-[24px] text-[2vw] md:text-[16px] py-3 px-6 min-w-[150px] max-w-[270px] ${styles.button}`}
                  >
                    {t("download_program")}
                  </Link>
                </motion.div>
              </motion.div>
            </div>
            <div className="absolute inset-y-0 left-125 flex items-center z-30">
              <div
                className="border-[3px] border-white rounded-full w-10 h-10 flex items-center justify-center bg-transparent cursor-pointer "
                onClick={handlePrev}
              >
                <FaChevronLeft className="text-white" />
              </div>
            </div>
            <div className=" inset-y-0 right-0 flex items-center z-30">
              <div
                className="border-[3px] border-white rounded-full w-10 h-10 flex items-center justify-center bg-transparent cursor-pointer mr-4"
                onClick={handleNext}
              >
                <FaChevronRight className="text-white" />
              </div>
            </div>
          </div>
        </div>

        <CampaignSymbol
          text="Xüsusi Təklif"
          position="bottom-left"
          size="small"
          animated={true}
          showText={true}
        />
      </motion.section>
      <Review />
      <Programs />
    </>
  );
};

export default MainSection;
