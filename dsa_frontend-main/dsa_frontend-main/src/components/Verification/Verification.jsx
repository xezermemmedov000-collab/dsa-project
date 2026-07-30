import { useState } from "react";
import "./Verification.css";
import { useNavigate } from "react-router-dom";

const Verification = () => {
  const [certificateId, setCertificateId] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (certificateId) {
      navigate(`/certificate/${certificateId}`);
      return;
    }
  };

  const handleChage = (e) => {
    setCertificateId(e.target.value);
  };

  return (
    <section className="pt-[9rem] min-h-full text-[#1a1135]">
      <div className="lg:max-w-[1140px] container mx-auto">
        <h1 className="font-normal text-3xl m-0 max-md:text-[26px]">
          Sertifikatların yoxlanılması
        </h1>
        <span className="text-[18px] font-normal pb-5 block max-md:text-xl">
          Sürətli. Təhlükəsiz. Etibarlı.
        </span>

        <p className="font-normal text-base m-0 leading-[22px] pb-[70px] max-md:pb-[30px]">
          Bu səhifə sertifikatların həqiqiliyini təsdiq etmək üçün istifadəyə
          verilmişdir. Hər bir sertifikatda səhifənin sağ alt hissəsində unikal
          Sertifikat ID-si yerləşir və hər ID yalnız bir sertifikata məxsusdur.
          Hər bir sertifikat üçün qeydlər hazırlanır və verilənlər bazasında
          saxlanılır. ID-ni daxil etdikdən sonra verilənlər bazası belə bir
          ID-yə məxsus tələbənin mövcudluğunu yoxlayacaq. Əgər doğruluq təsdiq
          olunarsa aşağıdakı məlumatların təsdiqini alacaqsınız: Ad, soyad və
          təlimin sonunda tələbənin təlim nəticəsində qazandığı nəticələrin
          təsdiqi.
        </p>
        <div className="row">
          {/* Left Side - Image */}
          <div className="col-sm-6 col-12 text-center !max-w-[600px]">
            <img
              className="certificate__image"
              src="/dsa_certificate.png"
              alt="certificate"
            />
          </div>

          {/* Right Side - Form */}
          <div className="col-md-5 col-sm-6 col-12">
            <form className="certificate__check" onSubmit={handleSubmit}>
              <span className="certificate__check-title">
                Sertifikatı yoxlayın
              </span>

              <div className="certificate__check-input">
                <div className="certificate__check-input-line"></div>
                <input
                  className="certificate__check-input-field"
                  type="text"
                  name="certificate_id"
                  placeholder="Sertifikat ID-ni daxil edin"
                  required
                  onChange={handleChage}
                />
              </div>

              <button
                type="submit"
                className="certificate__check-submit cursor-pointer active:scale-95 transition-transform duration-100"
              >
                Axtar
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Verification;
