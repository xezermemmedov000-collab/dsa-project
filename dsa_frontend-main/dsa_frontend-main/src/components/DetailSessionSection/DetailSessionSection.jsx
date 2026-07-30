import { FaCalendarAlt } from "react-icons/fa";
import PropTypes from "prop-types";
import Skeleton from "@mui/material/Skeleton";

const DetailSessionSection = ({
  selectedTraining,
  trainingData,
  formatDate,
  openModal,
}) => {
  const loading = !selectedTraining?.sessiyalar || !trainingData;

  return (
    <section>
      <div className="w-full mx-auto lg:w-5/6 py-10 px-2 md:px-5 lg:px-0">
        <div className="tables__title pt-10 pb-5">
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rectangular"
              width={200}
              height={30}
            />
          ) : (
            <h2 className="text-[#330033] text-[26px] font-bold">Sessiyalar</h2>
          )}
        </div>
        <div className="table__list flex flex-wrap xl:flex-nowrap justify-center md:justify-between xl:justify-between gap-5">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="table__card lg:w-2/5 xl:w-full md:w-2/5 sm:w-2/5 w-full"
              >
                <div className="card__title">
                  <Skeleton
                    animation="wave"
                    variant="text"
                    width="100%"
                    height={30}
                  />
                </div>
                <div className="card__body">
                  <div className="card__time justify-center border-b-2 border-[lightgray] flex items-center gap-2">
                    <Skeleton
                      animation="wave"
                      variant="circular"
                      width={25}
                      height={25}
                    />
                    <Skeleton
                      animation="wave"
                      variant="text"
                      width={150}
                      height={20}
                    />
                  </div>
                  <div className="training__price text-center">
                    <Skeleton
                      animation="wave"
                      variant="text"
                      width={120}
                      height={20}
                    />
                  </div>
                </div>
                <div className="card__button">
                  <Skeleton
                    animation="wave"
                    variant="rectangular"
                    width="100%"
                    height={40}
                  />
                </div>
              </div>
            ))
          ) : (
            selectedTraining?.sessiyalar?.map((training, index) => {
              const trainingInfo = trainingData[index];
              if (!trainingInfo) return null;
              return (
                <div
                  key={index}
                  className="table__card lg:w-2/5 xl:w-full md:w-2/5 sm:w-2/5 w-full"
                >
                  <div
                    style={{ backgroundColor: trainingInfo.bgcolor }}
                    className="card__title"
                  >
                    <h3>{selectedTraining.title}</h3>
                  </div>
                  <div className="card__body">
                    <div className="card__time justify-center border-b-2 border-[lightgray] flex items-center gap-2">
                      <FaCalendarAlt color={trainingInfo.bgcolor} />
                      <span className="text-[18px]">
                        {formatDate(training.date)}
                      </span>
                    </div>
                    <div className="training__price text-center">
                      <p>
                        <span>{selectedTraining.money} AZN</span>
                      </p>
                    </div>
                  </div>
                  <div className="card__button">
                    <button
                      className="hover:opacity-80"
                      style={{ backgroundColor: trainingInfo.bgcolor }}
                      onClick={() => openModal(selectedTraining)}
                    >
                      Qeydiyyatdan keç
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

DetailSessionSection.propTypes = {
  selectedTraining: PropTypes.object,
  trainingData: PropTypes.array,
  formatTime: PropTypes.func,
  addTime: PropTypes.func,
  formatDate: PropTypes.func,
  openModal: PropTypes.func,
};

export default DetailSessionSection;