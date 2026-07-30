import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

const ProgramPage = () => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const [email, setEmail] = useState("");
  const location = useLocation();
  const segments = location.pathname.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1];
  const [programData, setProgramData] = useState();
  const { t } = useTranslation();

  const clickHandle = async (e) => {
    e.preventDefault();

    if (!emailRegex.test(email)) {
      return toast.error(t("toast.invalid"));
    }

    if (!programData) {
      return toast.error(t("toast.error"));
    }

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/emailsubscription/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, program: programData.title }),
        }
      );

      if (response.status === 201) {
        window.open(programData.pdf, "_blank");
      }
    } catch (error) {
      console.error("Subscription error:", error);
    }
  };

  const fetchData = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/program/${lastSegment}`,
        {
          method: "GET",
        }
      );

      if (response.status === 200) {
        const data = await response.json();
        setProgramData(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastSegment]);

  return (
    <section className="pt-30">
      <div className="w-5/6 mx-auto flex flex-col items-center justify-start">
        <h2 className="text-[4vw] font-[300] md:text-[2.61vw]">
          Təlim proqramı
        </h2>
        <span className="text-[#28aaa8] text-[2vw] md:text-[2vw]">
          Təlim Proqramını Yükləmək Üçün Zəhmət Olmasa Emailinizi Daxil Edin
        </span>
        <form action="" onSubmit={clickHandle} className="w-5/6  mt-10">
          <input
            type="text"
            placeholder="Email:"
            className="border-b-1 w-full py-3 outline-none"
            onChange={(e) => setEmail(e.target.value)}
          />
          <button
            type="submit"
            className="w-full bg-[#28aaa8] text-[#fff] font-bold py-3  mt-5 rounded-[30px] cursor-pointer transition  duration-500 ease-in-out hover:bg-[#e2195b]"
          >
            GÖNDƏR
          </button>
        </form>
      </div>
    </section>
  );
};

export default ProgramPage;
