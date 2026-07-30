import { useEffect, useState } from "react";

const NotFound = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <section>
      <div className="container">
        <div className="gridd grid-cols-1 pt-[150px] justify-items-center">
          <img
            src="/logo-dark.png"
            alt="logo_dark"
            className="max-w-[500px] w-full transition-all duration-300"
          />
          <div className="duration-300">
            <h2
              className={`text-center transition-opacity duration-500 font-light text-[#212331] max-lg:text-[3rem] text-[2.5rem] ${
                visible ? "opacity-100" : "opacity-0"
              }`}
            >
              Axtardığınız səhifə tapılmadı :(
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
