import { useEffect, useState } from "react";
import "./Certificate.css";
import { useLocation, useNavigate } from "react-router-dom";
import LoadingScreen from "../Loading/Loading";

const Certificate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const certificateId = location.pathname.split("/")[2];
  const [loading, setLoading] = useState(true);
  const [certificateData, setCertificateData] = useState();

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/check-certificate/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            certificate_id: certificateId,
          }),
        }
      );

      if (response.status === 200) {
        const certificateData = await response.json();
        setCertificateData(certificateData);
      }

      if (!response.ok) {
        navigate("/verification");
      }
    } catch (error) {
      navigate("/verification");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [certificateId]);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <section className="certificate py-16">
      <div className="max-w-[1140px] mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Side */}
          <div>
            <div className="certificate__success">
              <div className="certificate__success-icon flex justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  xmlnsXlink="http://www.w3.org/1999/xlink"
                  width="101"
                  height="101"
                  viewBox="0 0 101 101"
                  role="img"
                  aria-labelledby="svgTitle"
                >
                  <title id="svgTitle">Profil resmi</title>
                  <image
                    width="101"
                    height="101"
                    href="data:img/png;base64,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"
                    preserveAspectRatio="xMidYMid meet"
                  />
                </svg>
              </div>
              <p className="certificate__success-info">
                {certificateData?.date} ildə {certificateData?.name} tərəfindən
                tamamlanmışdır.
              </p>
            </div>
          </div>

          {/* Right Side */}
          <div className="text-center">
            <img
              className="certificate__image mx-auto"
              src={certificateData?.image}
              alt="certificate"
            />
            <div className="certificate__success-download mt-4">
              <a
                href={certificateData?.file}
                download
                className="certificate__success-download-btn"
              >
                Yüklə
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Certificate;
