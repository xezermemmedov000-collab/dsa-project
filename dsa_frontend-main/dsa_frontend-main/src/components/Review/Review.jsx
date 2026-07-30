import React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const Review = () => {
  const { t, i18n } = useTranslation();

  return (
    <section className="">
      <div className="mx-auto px-4 sm:px-6 md:px-8 lg:px-5 xl:px-0 2xl:px-20 lg:w-5/6 h-auto">
        <h2
          className="text-[#279996] text-[4vw] sm:text-[3.5vw] md:text-[2.5vw] lg:text-[40px] mt-16 sm:mt-18 md:mt-20 mb-8 sm:mb-9 md:mb-10 font-[400]"
          data-aos="fade-up"
          data-aos-duration="600"
        >
          DSA {t("bootcamp_type")}
        </h2>
        <div className="text-justify flex flex-col md:flex-row gap-5 md:gap-0 md:justify-between">
          <div className="flex flex-col w-full text-[#000] md:w-4/5 lg:leading-[26px]">
            <h2
              className="font-bold text-[3.5vw] sm:text-[3vw] md:text-[20px] mb-3"
              data-aos="fade-up"
            >
              {t("overview")}
            </h2>
            <span
              className="text-left line text-[2.8vw]/[1.4] sm:text-[2.2vw]/[1.4] md:text-[13px] md:pr-35 tracking-wide"
              data-aos="fade-up"
            >
              {t("overviewtext1")}
            </span>
            <br />
            <span
              className="text-left text-[2.8vw]/[1.4] sm:text-[2.2vw]/[1.4] md:text-[13px] md:pr-35 tracking-wide"
              data-aos="fade-up"
            >
              {t("overviewtext2")}
            </span>
            <br />
            <span
              className="text-left text-[2.8vw]/[1.4] sm:text-[2.2vw]/[1.4] md:text-[13px] md:pr-35 tracking-wide"
              data-aos="fade-up"
            >
              {t("overviewtext3")}
            </span>
            <br />
            <span
              className="text-left text-[2.8vw]/[1.4] sm:text-[2.2vw]/[1.4] md:text-[13px] md:pr-35 tracking-wide"
              data-aos="fade-up"
            >
              {t("overviewtext4")}
            </span>
            <br />
            <span
              className="text-left text-[2.8vw]/[1.4] sm:text-[2.2vw]/[1.4] md:text-[13px] md:pr-15 tracking-wide"
              data-aos="fade-up"
            >
              {t("overview_sub_text")}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row md:flex-col gap-6 w-full text-[#000] md:w-1/4 tracking-wide lg:leading-[20px]">
            <div className="flex flex-col">
              <h3
                className="font-bold mb-2 text-[2.2vw] sm:text-[2vw] md:text-[16px] text-left"
                data-aos="fade-up"
              >
                {t("requirements")}
              </h3>
              <span
                className="text-[2.5vw] sm:text-[2.2vw] md:text-[14px] mb-3 text-left"
                data-aos="fade-up"
              >
                {t("requirements_description")}
              </span>
              <span
                className="text-[2.2vw] sm:text-[2vw] md:text-[13px] mb-3 text-left"
                data-aos="fade-up"
              >
                {t("extra_requirements")}
              </span>
              <span
                className="text-[2.2vw] sm:text-[2vw] md:text-[13px] mb-3 text-left"
                data-aos="fade-up"
              >
                {t("secondary_requirements")}
              </span>
            </div>
            <div className="flex flex-col w-full">
              <h3
                className="font-bold text-[2.2vw] sm:text-[2vw] md:text-[16px] text-left mb-2"
                data-aos="fade-up"
              >
                {t("duration")}
              </h3>
              <span
                className="text-[2.5vw] sm:text-[2.2vw] md:text-[13px] mb-1 text-left"
                data-aos="fade-up"
              >
                {t("duration_description")}
              </span>
            </div>
            <div className="flex flex-col">
              <h3
                className="font-bold text-[2.2vw] sm:text-[2vw] md:text-[16px] text-left mb-2"
                data-aos="fade-up"
              >
                {t("location")}
              </h3>
              <span
                className="text-[2.2vw] sm:text-[2vw] md:text-[13px] text-left"
                data-aos="fade-up"
              >
                {t("location_description")}
              </span>
            </div>
          </div>
        </div>
        <div
          className="flex items-center justify-start"
          style={{ marginTop: "-50px" }}
          data-aos="fade-up"
        >
          <Link
            to={"/muraciet"}
            className="text-[2.5vw] sm:text-[2.2vw] md:text-[16px] text-nowrap text-center bg-[#28AAA8] text-[#fff] py-3 px-10 rounded-[30px] cursor-pointer duration-500 ease-in-out hover:bg-[#e2195b]"
          >
            {t("apply_now")}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Review;
