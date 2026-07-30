import { NavLink, useLocation } from "react-router-dom";
import logoBlack from "../../assets/svg/logoBlack.svg";
import logo from "../../assets/svg/8bf0d7d8.svg";
import { IoMdArrowDropdown } from "react-icons/io";
import { useEffect, useRef, useState } from "react";
import PracticTable from "../PracticTable/PracticTable";
import { AiOutlineMenu } from "react-icons/ai";
import Sidebar from "../Sidebar/Sidebar";
import IconsSection from "../IconsSection/IconsSection";
import { t } from "i18next";
import { HashLink } from "react-router-hash-link";

const Headers = () => {
  const [preventOpen, setPreventOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [currentScroll, setCurrentScroll] = useState(0);
  const [chooseScroll, setChooseScroll] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [open, setOpen] = useState(false);
  const [bgColor, setBgColor] = useState(false);

  const location = useLocation();
  const isLocation = location.pathname === "/";
  const isFirstRender = useRef(true);

  const animationClass = isFirstRender.current
    ? ""
    : open
    ? "sidebar"
    : "close";

  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    isFirstRender.current = false;
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const sections = [
        "main",
        "customer",
        "training",
        "team",
        "faq",
        "contact",
      ];
      const scrollPosition = window.scrollY;

      sections.forEach((section) => {
        const el = document.getElementById(section);
        if (el) {
          const offsetTop = el.offsetTop;
          const offsetHeight = el.offsetHeight;

          if (
            scrollPosition >= offsetTop - 100 &&
            scrollPosition < offsetTop + offsetHeight - 100
          ) {
            setActiveSection(section);
          }
        }
      });
    };

    if (isLocation) {
      window.addEventListener("scroll", handleScroll);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isLocation]);

  useEffect(() => {
    const handleNavigation = () => {
      const scroll = window.scrollY;

      if (scroll > 50) {
        setChooseScroll(true);
        setDropdown(false);
      } else {
        setChooseScroll(false);
        setActiveSection("");
      }
      setCurrentScroll(scroll);
    };

    window.addEventListener("scroll", handleNavigation);
    return () => {
      window.removeEventListener("scroll", handleNavigation);
    };
  }, [currentScroll]);

  useEffect(() => {
    if (!isLocation) {
      setBgColor(true);
      setActiveSection("");
      setDropdown(false);
    } else {
      setBgColor(false);
      setDropdown(false);
      window.scroll(0, 0);
    }
  }, [isLocation]);

  useEffect(() => {
    setOpen(false);
    setDropdown(false);
  }, [location.pathname]);

  useEffect(() => {
    const getBootcampData = async () => {
      try {
        const trainingsRes = await fetch(`${BASE_URL}/bootcamps/`);
        let trainingsData = await trainingsRes.json();

        trainingsData = (trainingsData.results || trainingsData)
          .filter((training) => training.is_active)
          .sort((a, b) => a.order - b.order);

        trainingsData.forEach((training) => {
          training.bootcamp_tipi = training.bootcamp_tipi
            .filter((tip) => tip.is_active)
            .sort((a, b) => a.order - b.order);

          training.bootcamp_tipi.forEach((tip) => {
            tip.telimler = tip.telimler
              .filter((telim) => telim.is_active)
              .sort((a, b) => a.order - b.order);
          });
        });

        setTrainings(trainingsData);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    getBootcampData();
  }, [BASE_URL]);

  const handleClick = () => {
    setPreventOpen(true);
    setTimeout(() => {
      setDropdown((prev) => !prev);
    }, 0);
  };

  useEffect(() => {
    if (!preventOpen) {
      setDropdown(false);
    }
  }, [preventOpen]);

  const handleCloseMenu = () => {
    setOpen(false);
    setDropdown(false);
  };

  return (
    <div className="w-full bg-white sticky top-0 z-50 flex justify-center">
      <div
        className={`${
          chooseScroll ? "scrolled" : bgColor ? "bgColor" : ""
        }  w-full  flex items-center xl:justify-center max-md:justify-between md:justify-between xl:gap-[150px]  px-5 md:px-8 lg:px-12 xl:px-16 h-20 nav font-[300]`}
      >
        {isLocation ? (
          <>
            <div className="w-32 sm:w-36 md:w-40 lg:w-44 pl-1">
              <img
                src={
                  chooseScroll
                    ? "/assets/logoBlack.svg"
                    : "/assets/8bf0d7d8.svg"
                }
                alt="logo"
                className="w-full h-auto min-w-[120px] max-w-[180px] transition-all duration-300 ease-in-out"
              />
            </div>
            <ul className="text-nowrap pr-1 hidden lg:flex items-center gap-5 xl:gap-10 text-[16px]">
              <li>
                <HashLink
                  to="/#main"
                  smooth={true}
                  duration={1500}
                  className={`${
                    activeSection === "main" ? "active" : ""
                  } hover:text-[#fccd00] cursor-pointer`}
                >
                  {t("nav.main")}
                </HashLink>
              </li>
              <li>
                <HashLink
                  to="/#customer"
                  smooth={true}
                  duration={1500}
                  className={`${
                    activeSection === "customer" ? "active" : ""
                  } hover:text-[#fccd00] cursor-pointer`}
                >
                  {t("nav.customer")}
                </HashLink>
              </li>
              <li>
                <HashLink
                  to="/#training"
                  smooth={true}
                  duration={1500}
                  className={`${
                    activeSection === "training" ? "active" : ""
                  } hover:text-[#fccd00] cursor-pointer`}
                >
                  {t("nav.training")}
                </HashLink>
              </li>
              <li>
                <HashLink
                  to="/#team"
                  smooth={true}
                  duration={1500}
                  className={`${
                    activeSection === "team" ? "active" : ""
                  } hover:text-[#fccd00] cursor-pointer`}
                >
                  {t("nav.team")}
                </HashLink>
              </li>
              <li>
                <HashLink
                  to="/#faq"
                  smooth={true}
                  duration={1500}
                  className={`${
                    activeSection === "faq" ? "active" : ""
                  } hover:text-[#fccd00] cursor-pointer`}
                >
                  {t("nav.faq")}
                </HashLink>
              </li>
              <li>
                <HashLink
                  to="/#contact"
                  smooth={true}
                  duration={1500}
                  className={`${
                    activeSection === "contact" ? "active" : ""
                  } hover:text-[#fccd00] cursor-pointer`}
                >
                  {t("nav.contact")}
                </HashLink>
              </li>
              <li
                onClick={handleClick}
                className="flex items-center gap-1 relative hover:text-[#fccd00] cursor-pointer"
              >
                {t("nav.trainings")}
                <IoMdArrowDropdown />
              </li>
            </ul>
          </>
        ) : (
          <>
            <NavLink to="/" className="w-32 sm:w-36 md:w-40 lg:w-44">
              <img
                src={chooseScroll ? logoBlack : logo}
                alt="logo"
                className="w-full h-auto min-w-[120px] max-w-[180px] transition-all duration-300 ease-in-out"
              />
            </NavLink>
            <ul className="text-nowrap hidden lg:flex items-center gap-5 xl:gap-10 text-[16px]">
              <li>
                <NavLink to="/">{t("nav.main")}</NavLink>
              </li>
              <li>
                <NavLink to="/">{t("nav.customer")}</NavLink>
              </li>
              <li>
                <NavLink to="/">{t("nav.training")}</NavLink>
              </li>
              <li>
                <NavLink to="/">{t("nav.team")}</NavLink>
              </li>
              <li>
                <NavLink to="/">{t("nav.faq")}</NavLink>
              </li>
              <li>
                <NavLink to="/">{t("nav.contact")}</NavLink>
              </li>
              <li
                onClick={handleClick}
                className="flex items-center gap-1 relative hover:text-[#fccd00] cursor-pointer"
              >
                {t("nav.trainings")}
                <IoMdArrowDropdown />
              </li>
            </ul>
          </>
        )}

        <div className="hidden lg:block">
          <IconsSection />
        </div>

        <AiOutlineMenu
          className={`${open ? "hidden" : ""} block lg:hidden`}
          onClick={() => setOpen(true)}
        />

        <Sidebar
          data={animationClass}
          activeSection={activeSection}
          isLocation={isLocation}
          handleClick={handleClick}
          handleCloseMenu={handleCloseMenu}
        />

        {dropdown && (
          <PracticTable
            trainings={trainings}
            loading={loading}
            setDropdown={setDropdown}
            setPreventOpen={setPreventOpen}
          />
        )}
      </div>
    </div>
  );
};

export default Headers;
