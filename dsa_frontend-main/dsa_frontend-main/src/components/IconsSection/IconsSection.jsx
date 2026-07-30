import { FaFacebook, FaInstagram, FaWhatsapp, FaYoutube } from "react-icons/fa";
import { NavLink } from "react-router-dom";

const IconsSection = () => {
  return (
    <div className="flex flex-nowrap items-center gap-3">
      <NavLink
        aria-label="Facebook"
        to={"https://www.facebook.com/share/18dCBin8Y7/?mibextid=wwXIfr"}
        className="text-[20px] cursor-pointer hover:text-[#fccd00] transition-colors duration-300"
      >
        <FaFacebook />
      </NavLink>
      <NavLink
        aria-label="Instagram"
        to={
          "https://www.instagram.com/datascienceacademy_?igsh=MWQ3M2Y5M3VuYmU5cw=="
        }
        className="text-[20px] cursor-pointer hover:text-[#fccd00] transition-colors duration-300"
      >
        <FaInstagram />
      </NavLink>
      <NavLink
        aria-label="Youtube"
        to={
          "https://youtube.com/@qssanalytics?si=N6JU_cmrsnQL9v3b"
        }
        className="text-[20px] cursor-pointer hover:text-[#fccd00] transition-colors duration-300"
      >
        <FaYoutube />
      </NavLink>
      <NavLink
        aria-label="Whatsapp"
        to={"https://wa.me/994773414340"}
        className="text-[20px] cursor-pointer hover:text-[#fccd00] transition-colors duration-300"
      >
        <FaWhatsapp />
      </NavLink>
    </div>
  );
};

export default IconsSection;
