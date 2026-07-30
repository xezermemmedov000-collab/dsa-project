import { IoMdArrowDropdown } from "react-icons/io";
import { IoClose } from "react-icons/io5";
import { NavLink } from "react-router-dom";
import PropTypes from "prop-types";
import IconsSection from "../IconsSection/IconsSection";
import { t } from "i18next";
import { HashLink } from "react-router-hash-link";

const Sidebar = ({
  data,
  activeSection,
  handleClick,
  handleCloseMenu,
  isLocation,
}) => {
  if (data === "") return null;
  const getAnimationClass = () => {
    if (data === "sidebar") return "sidebar";
    if (data === "close") return "close";
    return "";
  };
  return (
    <div className={`${getAnimationClass()} md:w-0`}>
    <ul className="md:hidden h-[100vh] text-nowrap text-[3vw] flex flex-col items-center gap-5 py-20 relative">
      <span
        className="absolute top-[30px] right-[20px] text-[20px]"
        onClick={handleCloseMenu}
      >
        <IoClose />
      </span>
  
      {isLocation ? (
        <>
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
        </>
      ) : (
        <>
          <li><NavLink to="/">{t("nav.main")}</NavLink></li>
          <li><NavLink to="/">{t("nav.customer")}</NavLink></li>
          <li><NavLink to="/">{t("nav.training")}</NavLink></li>
          <li><NavLink to="/">{t("nav.team")}</NavLink></li>
          <li><NavLink to="/">{t("nav.faq")}</NavLink></li>
          <li><NavLink to="/">{t("nav.contact")}</NavLink></li>
        </>
      )}
  
      <li
        onClick={handleClick}
        className="flex items-center gap-1 relative hover:text-[#fccd00] cursor-pointer"
      >
        {t("nav.trainings")}
        <IoMdArrowDropdown />
      </li>
  
      <li className="w-full">
        <div className="flex flex-wrap justify-center gap-3 sm:gap-5 px-2">
          <IconsSection />
        </div>
      </li>
    </ul>
  </div>
  
  );
};
Sidebar.propTypes = {
  activeSection: PropTypes.string,
  handleClick: PropTypes.func.isRequired,
  handleCloseMenu: PropTypes.func.isRequired,
  isLocation: PropTypes.bool.isRequired,
  data: PropTypes.string.isRequired,
};

export default Sidebar;
