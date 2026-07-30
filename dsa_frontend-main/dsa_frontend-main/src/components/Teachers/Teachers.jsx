import { useEffect, useState } from "react";
import "./Teachers.css";
import { useTranslation } from "react-i18next";
import Popup from "../Popup/Popup";
import { motion } from "motion/react";

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const { t } = useTranslation();
  const BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const response = await fetch(`${BASE_URL}/muellimler/`);

        if (!response.ok) {
          throw new Error("Error fetching training details");
        }

        const data = await response.json();

        const list = Array.isArray(data.results || data)
          ? data.results || data
          : [];

        // ✅ ID-yə görə sıralama (artan)
        const sorted = [...list].sort((a, b) => a.id - b.id);

        setTeachers(sorted);
      } catch (err) {
        console.error("Fetch Error:", err);
      }
    };

    fetchTeacher();
  }, [BASE_URL]);

  const handleOpen = (teacher) => {
    setSelectedTeacher(teacher);
  };

  const handleClose = (event) => {
    if (event.target === event.currentTarget) {
      setSelectedTeacher(null);
    }
  };

  return (
    <>
      <div className="contanierr">
        <div className="teachers">
          <div className="teacher__title">
            <motion.h2
              initial={{ opacity: 0, y: 100 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              viewport={{ once: true }}
              className="md:text-[40px] text-[30px]"
            >
              {t("teachers.title")}
            </motion.h2>
          </div>

          <div className="teacher__list">
            {teachers.map((teacher) => (
              <div
                key={teacher.id}
                onClick={() => handleOpen(teacher)}
                className="teacher__profile"
              >
                <div className="profile__img">
                  <img src={teacher.image} alt={teacher.name} />
                </div>

                <div className="profile__info">
                  <h3>{teacher.name}</h3>
                  <h4>{teacher.work_position}</h4>
                  <span>{teacher.work_location}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedTeacher && (
        <Popup
          teacher={selectedTeacher}
          handleClose={handleClose}
        />
      )}
    </>
  );
};

export default Teachers;
