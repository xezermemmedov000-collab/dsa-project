import React from "react";
import { useTranslation } from "react-i18next";
import project from "../../assets/png/layiheler.png";
import career from "../../assets/png/karyera.png";
import community from "../../assets/png/community.png";
import edu from "../../assets/png/edu.png";
import mentor from "../../assets/png/mentor.png";
import practic from "../../assets/png/telim.png";
import styles from "./Programs.module.css";

const Programs = () => {
  const { t, i18n } = useTranslation();
  return (
    <section className="my-20 second-main-section ">
      <div className="flex flex-col  items-left  mx-auto text-[#555555]  px-5 lg:w-5/6 md:px-10 lg:px-5 xl:px-0 2xl:px-20">
        <h2
          className="text-[#212331] text-[5vw] font-[300] md:text-[40px]"
          data-aos="fade-up"
          data-aos-duration="400"
        >
          {t("program_advantages")}
        </h2>
        <div className=" flex justify-between  gap-5 my-10 flex-wrap text-left main-div ">
          <div
            className={`${styles.programItem} flex flex-col items-left w-[45%] cursor-pointer sub-main-div md:w-[32%]`}
            data-aos="fade-up"
            data-aos-duration="400"
            data-aos-delay="0"
          >
            <div className={`${styles.eduCircle}`}>
              <img src={edu} alt="edu" className={styles.programImage} />
            </div>
            <h4 className="text-[2.5vw] text-[#000] font-bold md:text-[16px]">
              {t("data_science_bootcamp")}
            </h4>
            <p className="text-[2.5vw] text-[#000] md:text-[13px] sm:text-[14px]">
              {t("data_science_bootcamp_desc")}
            </p>
          </div>

          <div
            className={`${styles.programItem} flex flex-col items-left w-[45%] cursor-pointer sub-main-div md:w-[32%]`}
            data-aos="fade-up"
            data-aos-duration="500"
            data-aos-delay="0"
          >
            <div
              className={`${styles.circleContainer} ${styles.practicCircle}`}
            >
              <img
                src={practic}
                alt="practic"
                className={styles.programImage}
              />
            </div>
            <h4 className="text-[2.5vw] text-[#000] font-bold md:text-[18px]">
              {t("training_program")}
            </h4>
            <p className="text-[2.5vw] text-[#000] md:text-[13px] sm:text-[12px]">
              {t("training_program_desc")}
            </p>
          </div>

          <div
            className={`${styles.programItem} flex flex-col items-left w-[45%] cursor-pointer sub-main-div md:w-[32%]`}
            data-aos="fade-up"
            data-aos-duration="600"
            data-aos-delay="0"
          >
            <div className={`${styles.circleContainer} ${styles.mentorCircle}`}>
              <img src={mentor} alt="mentor" className={styles.programImage} />
            </div>
            <h4 className="text-[2.5vw] text-[#000] font-bold md:text-[18px]">
              {t("mentor_selection")}
            </h4>
            <p className="text-[2.5vw] text-[#000] md:text-[13px] sm:text-[14px]">
              {t("mentor_selection_desc")}
            </p>
          </div>

          <div
            className={`${styles.programItem} flex flex-col items-left w-[45%] cursor-pointer sub-main-div md:w-[32%]`}
            data-aos="fade-up"
            data-aos-duration="400"
          >
            <div
              className={`${styles.circleContainer} ${styles.projectCircle}`}
            >
              <img
                src={project}
                alt="project"
                className={styles.programImage}
              />
            </div>
            <h4 className="text-[2.5vw] text-[#000] font-bold md:text-[18px]">
              {t("projects")}
            </h4>
            <p className="text-[2.5vw] text-[#000] md:text-[13px] sm:text-[14px]">
              {t("projects_desc")}
            </p>
          </div>

          <div
            className={`${styles.programItem} flex flex-col items-left w-[45%] cursor-pointer sub-main-div md:w-[32%]`}
            data-aos="fade-up"
            data-aos-duration="500"
          >
            <div className={`${styles.circleContainer} ${styles.careerCircle}`}>
              <img src={career} alt="career" className={styles.programImage} />
            </div>
            <h4 className="text-[2.5vw] text-[#000] font-bold md:text-[18px]">
              {t("career_support")}
            </h4>
            <p className="text-[2.5vw] text-[#000] md:text-[13px] sm:text-[14px]">
              {t("career_support_desc")}
            </p>
          </div>

          <div
            className={`${styles.programItem} flex flex-col items-left w-[45%] cursor-pointer sub-main-div md:w-[32%]`}
            data-aos="fade-up"
            data-aos-duration="600"
          >
            <div
              className={`${styles.circleContainer} ${styles.communityCircle}`}
            >
              <img
                src={community}
                alt="community"
                className={styles.programImage}
              />
            </div>
            <h4 className="text-[2.5vw] text-[#000] font-bold md:text-[18px]">
              {t("community")}
            </h4>
            <p className="text-[2.5vw] text-[#000] md:text-[13px] sm:text-[14px]">
              {t("community_desc")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Programs;
