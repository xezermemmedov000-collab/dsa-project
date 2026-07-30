import PropTypes from 'prop-types';
import Skeleton from "@mui/material/Skeleton";

const DetailSertificateSection = ({ selectedTraining }) => {
  const loading = !selectedTraining;

  return (
    <section>
      <div className="flex items-center flex-col justify-between lg:w-5/6 mx-auto my-10 px-2 md:px-5 lg:px-0">
        <div className="mb-5 w-full">
          {loading ? (
            <>
              <Skeleton
                animation="wave"
                variant="rectangular"
                width={300}
                height={40}
                className="mb-5"
              />
              <Skeleton
                animation="wave"
                variant="text"
                width="100%"
                height={20}
              />
              <Skeleton
                animation="wave"
                variant="text"
                width="100%"
                height={20}
              />
              <Skeleton
                animation="wave"
                variant="text"
                width="90%"
                height={20}
              />
              <Skeleton
                animation="wave"
                variant="text"
                width="70%"
                height={20}
              />
              <Skeleton
                animation="wave"
                variant="text"
                width="60%"
                height={20}
              />
              <Skeleton
                animation="wave"
                variant="text"
                width="50%"
                height={20}
              />
            </>
          ) : (
            <>
              <h1 className="text-[40px] font-[400] text-[#330033] mb-5">
                Təlim haqqında məlumat
              </h1>
              <p className="text-[18px] font-[400] text-[#330033]">
                {selectedTraining?.information}
              </p>
            </>
          )}
        </div>
        <div className="flex justify-between items-center lg:flex-row flex-col w-full">
          <div className="flex flex-col gap-10 lg:w-4/5 xl:w-1/2">
            <div>
              {loading ? (
                <>
                  <Skeleton
                    animation="wave"
                    variant="rectangular"
                    width={300}
                    height={40}
                    className="mb-5"
                  />
                  <Skeleton
                    animation="wave"
                    variant="text"
                    width="100%"
                    height={20}
                  />
                  <Skeleton
                    animation="wave"
                    variant="text"
                    width="100%"
                    height={20}
                  />
                  <Skeleton
                    animation="wave"
                    variant="text"
                    width="90%"
                    height={20}
                  />
                  <Skeleton
                    animation="wave"
                    variant="text"
                    width="70%"
                    height={20}
                  />
                  <Skeleton
                    animation="wave"
                    variant="text"
                    width="60%"
                    height={20}
                  />
                  <Skeleton
                    animation="wave"
                    variant="text"
                    width="50%"
                    height={20}
                  />
                </>
              ) : (
                <>
                  <h1 className="text-[40px] font-[400] text-[#330033] mb-5">
                    Bu təlim kimlər üçündür?
                  </h1>
                  <p className="text-[18px] font-[400] text-[#330033]">
                    {selectedTraining?.for_who}
                  </p>
                </>
              )}
            </div>
            <div>
              {loading ? (
                <>
                  <Skeleton
                    animation="wave"
                    variant="rectangular"
                    width={300}
                    height={40}
                    className="mb-5"
                  />
                  <Skeleton
                    animation="wave"
                    variant="text"
                    width="100%"
                    height={20}
                  />
                  <Skeleton
                    animation="wave"
                    variant="text"
                    width="80%"
                    height={20}
                  />
                  <Skeleton
                    animation="wave"
                    variant="text"
                    width="60%"
                    height={20}
                  />
                </>
              ) : (
                <>
                  <h1 className="text-[40px] font-[400] text-[#330033] mb-5">
                    Sertifikat
                  </h1>
                  <p className="text-[18px] font-[400] text-[#330033]">
                    {selectedTraining?.certificates}
                  </p>
                </>
              )}
            </div>
          </div>
          <div className="w-full lg:w-10/12 xl:w-2/5 mt-5 lg:mt-0">
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rectangular"
                width="100%"
                height={310}
              />
            ) : (
              <img
                src={selectedTraining?.certificate_image}
                alt="sertifikat"
                className=""
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

DetailSertificateSection.propTypes = {
  selectedTraining: PropTypes.shape({
    information: PropTypes.string,
    for_who: PropTypes.string,
    certificates: PropTypes.string,
    certificate_image: PropTypes.string,
  }),
};

export default DetailSertificateSection;