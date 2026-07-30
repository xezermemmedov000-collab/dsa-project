import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "react-modal";

Modal.setAppElement("#root");

const Metinler = () => {
  const [data, setData] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    information: "",
    money: "",
    for_who: "",
    certificates: "",
    image: null,
    certificate_image: null,
    trainings: "",
    is_active: true,
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trainingsOptions, setTrainingsOptions] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  if (!API_BASE_URL) {
    console.error(
      "VITE_API_URL ətraf mühit dəyişəni təyin edilməyib! .env faylını yoxlayın."
    );
    toast.error("API URL təyin edilməyib! .env faylını yoxlayın.");
  }

  const API_URL = `${API_BASE_URL}/metinler/`;
  const TRAININGS_API_URL = `${API_BASE_URL}/telimler/`;

  const fetchAllPages = async (url) => {
    let results = [];
    let nextUrl = url;
    while (nextUrl) {
      const response = await axios.get(nextUrl);
      const responseData = response.data;
if (responseData && responseData.results) {
        results = results.concat(responseData.results);
        // Backend bəzən növbəti səhifə linkini http:// olaraq qaytarır,
        // bu isə https səhifədə "Mixed Content" xətasına səbəb olur.
        nextUrl = responseData.next
          ? responseData.next.replace(/^http:\/\//, "https://")
          : null;
      } else {
        results = Array.isArray(responseData) ? responseData : results;
        nextUrl = null;
      }
    }
    return results;
  };

  useEffect(() => {
    fetchData();
    fetchTrainings();
  }, []);

  const fetchData = () => {
    setLoading(true);
    fetchAllPages(API_URL)
      .then((allResults) => {
        setData(allResults);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Mətinlər verisi alınamadı:", error);
        toast.error("Mətinlər yüklənmədi!");
        setLoading(false);
      });
  };

  const fetchTrainings = () => {
    fetchAllPages(TRAININGS_API_URL)
      .then((allResults) => {
        setTrainingsOptions(allResults);
      })
      .catch((error) => {
        console.error("Təlimlər verisi alınamadı:", error);
        toast.error("Təlimlər yüklənmədi!");
      });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setFormData({
      ...formData,
      [name]:
        type === "checkbox" ? checked : type === "file" ? files[0] : value,
    });
  };

  const handleTrainingChange = (e) => {
    setFormData({
      ...formData,
      trainings: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSend = new FormData();
    dataToSend.append("title", formData.title);
    dataToSend.append("description", formData.description);
    dataToSend.append("information", formData.information);
    dataToSend.append("money", formData.money);
    dataToSend.append("for_who", formData.for_who);
    dataToSend.append("certificates", formData.certificates);
    dataToSend.append("trainings", formData.trainings);
    if (formData.image) dataToSend.append("image", formData.image);
    if (formData.certificate_image)
      dataToSend.append("certificate_image", formData.certificate_image);
    dataToSend.append("is_active", formData.is_active);

    setLoading(true);
    if (editingId) {
      axios
        .put(`${API_URL}${editingId}/`, dataToSend, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then(() => {
          fetchData();
          closeModal();
          toast.success("Mətin uğurla redaktə edildi!");
        })
        .catch((error) => {
          console.error("Yeniləmə uğursuz oldu:", error.response?.data);
          toast.error(
            "Yeniləmə uğursuz oldu: " + JSON.stringify(error.response?.data)
          );
          setLoading(false);
        });
    } else {
      axios
        .post(API_URL, dataToSend, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then(() => {
          fetchData();
          closeModal();
          toast.success("Yeni mətin uğurla əlavə edildi!");
        })
        .catch((error) => {
          console.error("Əlavə etmə uğursuz oldu:", error.response?.data);
          toast.error(
            "Əlavə etmə uğursuz oldu: " + JSON.stringify(error.response?.data)
          );
          setLoading(false);
        });
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      title: item.title || "",
      description: item.description || "",
      information: item.information || "",
      money: item.money || "",
      for_who: item.for_who || "",
      certificates: item.certificates || "",
      image: null,
      certificate_image: null,
      trainings: item.trainings || "",
      is_active: item.is_active !== undefined ? item.is_active : true,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Bu mətni silmək istədiyinizə əminsiniz?")) {
      setLoading(true);
      axios
        .delete(`${API_URL}${id}/`)
        .then(() => {
          fetchData();
          toast.success("Mətin uğurla silindi!");
          const totalPages = Math.ceil(data.length / itemsPerPage);
          if (currentPage > totalPages) {
            setCurrentPage(totalPages || 1);
          }
        })
        .catch((error) => {
          console.error("Silmə uğursuz oldu:", error);
          toast.error("Silmə uğursuz oldu!");
          setLoading(false);
        });
    }
  };

  const openModal = (isEdit = false, item = null) => {
    if (isEdit && item) {
      setEditingId(item.id);
      setFormData({
        title: item.title || "",
        description: item.description || "",
        information: item.information || "",
        money: item.money || "",
        for_who: item.for_who || "",
        certificates: item.certificates || "",
        image: null,
        certificate_image: null,
        trainings: item.trainings || "",
        is_active: item.is_active !== undefined ? item.is_active : true,
      });
    } else {
      setFormData({
        title: "",
        description: "",
        information: "",
        money: "",
        for_who: "",
        certificates: "",
        image: null,
        certificate_image: null,
        trainings: "",
        is_active: true,
      });
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      title: "",
      description: "",
      information: "",
      money: "",
      for_who: "",
      certificates: "",
      image: null,
      certificate_image: null,
      trainings: "",
      is_active: true,
    });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const filteredData = data.filter(
    (item) =>
      (item.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.information || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.for_who || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.certificates || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="content">
      <div className="container-fluid">
        <h1 className="text-center mb-4">Mətinlər</h1>
        {loading && (
          <div className="text-center">
            <p>Yüklənir...</p>
          </div>
        )}
        {!loading && (
          <>
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Axtar..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                style={{
                  maxWidth: "300px",
                  marginLeft: "auto",
                  display: "block",
                }}
              />
            </div>
            <div className="text-end mb-3">
              <button
                className="btn btn-primary"
                onClick={() => openModal(false)}
              >
                Yeni Mətn Əlavə Et
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Mətinlər Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "100px" }}>Şəkil</th>
                        <th style={{ minWidth: "150px" }}>Başlıq</th>
                        <th style={{ minWidth: "200px" }}>Açıqlama</th>
                        <th style={{ minWidth: "200px" }}>Məlumat</th>
                        <th style={{ minWidth: "100px" }}>Pul</th>
                        <th style={{ minWidth: "150px" }}>Kimə</th>
                        <th style={{ minWidth: "200px" }}>Sertifikatlar</th>
                        <th style={{ minWidth: "100px" }}>Sertifikat Şəkli</th>
                        <th style={{ minWidth: "150px" }}>Təlimlər</th>
                        <th style={{ minWidth: "200px" }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>
                            {item.image ? (
                              <img
                                src={item.image}
                                alt="Şəkil"
                                style={{
                                  width: "50px",
                                  height: "50px",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              "Şəkil yoxdur"
                            )}
                          </td>
                          <td className="text-truncate">{item.title}</td>
                          <td className="text-truncate">
                            {truncateText(item.description)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.information)}
                          </td>
                          <td className="text-truncate">{item.money || "-"}</td>
                          <td className="text-truncate">
                            {truncateText(item.for_who)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.certificates) || "-"}
                          </td>
                          <td>
                            {item.certificate_image ? (
                              <img
                                src={item.certificate_image}
                                alt="Sertifikat Şəkli"
                                style={{
                                  width: "50px",
                                  height: "50px",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              "Şəkil yoxdur"
                            )}
                          </td>
                          <td className="text-truncate">
                            {trainingsOptions.find(
                              (t) => t.id === item.trainings
                            )?.title || "-"}
                          </td>
                          <td>
                            <button
                              className="btn btn-warning btn-sm"
                              onClick={() => handleEdit(item)}
                              title="Redaktə Et"
                            >
                              <i class="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button
                              className="btn btn-danger btn-sm ml-2"
                              onClick={() => handleDelete(item.id)}
                              title="Sil"
                            >
                              <i class="fa-solid fa-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {data.length > 0 && (
                  <div className="d-flex justify-content-center mt-4">
                    <nav>
                      <ul className="pagination">
                        <li
                          className={`page-item ${
                            currentPage === 1 ? "disabled" : ""
                          }`}
                        >
                          <button
                            className="page-link"
                            onClick={handlePrevPage}
                          >
                            Əvvəlki
                          </button>
                        </li>
                        {pageNumbers.map((number) => (
                          <li
                            key={number}
                            className={`page-item ${
                              currentPage === number ? "active" : ""
                            }`}
                          >
                            <button
                              className="page-link"
                              onClick={() => handlePageChange(number)}
                            >
                              {number}
                            </button>
                          </li>
                        ))}
                        <li
                          className={`page-item ${
                            currentPage === totalPages ? "disabled" : ""
                          }`}
                        >
                          <button
                            className="page-link"
                            onClick={handleNextPage}
                          >
                            Sonrakı
                          </button>
                        </li>
                      </ul>
                    </nav>
                  </div>
                )}
              </div>
            </div>

            <Modal
              isOpen={isModalOpen}
              onRequestClose={closeModal}
              style={{
                content: {
                  top: "50%",
                  left: "50%",
                  right: "auto",
                  bottom: "auto",
                  marginRight: "-50%",
                  transform: "translate(-50%, -50%)",
                  width: "90%",
                  maxWidth: "700px",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  padding: "25px",
                  borderRadius: "12px",
                  backgroundColor: "#ffffff",
                  boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
                  border: "none",
                },
                overlay: {
                  backgroundColor: "rgba(0, 0, 0, 0.6)",
                },
              }}
            >
              <h2
                className="mb-4 text-center"
                style={{ color: "#333", fontSize: "24px", fontWeight: "600" }}
              >
                {editingId ? "Mətni Redaktə Et" : "Yeni Mətn Əlavə Et"}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Başlıq
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Açıqlama
                  </label>
                  <textarea
                    className="form-control"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Məlumat
                  </label>
                  <textarea
                    className="form-control"
                    name="information"
                    value={formData.information}
                    onChange={handleInputChange}
                    rows="3"
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Pul
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    name="money"
                    value={formData.money}
                    onChange={handleInputChange}
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Kimə
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="for_who"
                    value={formData.for_who}
                    onChange={handleInputChange}
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Sertifikatlar
                  </label>
                  <textarea
                    className="form-control"
                    name="certificates"
                    value={formData.certificates}
                    onChange={handleInputChange}
                    rows="3"
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Şəkil
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    name="image"
                    onChange={handleInputChange}
                    style={{ borderRadius: "8px", padding: "4px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Sertifikat Şəkli
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    name="certificate_image"
                    onChange={handleInputChange}
                    style={{ borderRadius: "8px", padding: "4px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Təlimlər
                  </label>
                  <select
                    className="form-control"
                    name="trainings"
                    value={formData.trainings}
                    onChange={handleTrainingChange}
                    style={{ borderRadius: "8px", padding: "4px" }}
                  >
                    <option value="">Təlim seçin</option>
                    {trainingsOptions.map((training) => (
                      <option key={training.id} value={training.id}>
                        {training.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <div className="form-check ms-2">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      name="is_active"
                      checked={formData.is_active}
                      onChange={handleInputChange}
                    />
                    <label
                      className="form-check-label ms-2"
                      style={{ color: "#444" }}
                    >
                      Aktivdir
                    </label>
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-4 mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                    style={{ padding: "10px 20px", borderRadius: "8px" }}
                  >
                    {loading
                      ? "Göndərilir..."
                      : editingId
                      ? "Yadda Saxla"
                      : "Əlavə Et"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary mx-2"
                    onClick={closeModal}
                    style={{ padding: "10px 20px", borderRadius: "8px" }}
                  >
                    Bağla
                  </button>
                </div>
              </form>
            </Modal>
          </>
        )}
      </div>
    </div>
  );
};

export default Metinler;
//Bura
/*
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "react-modal";

Modal.setAppElement("#root");

const Metinler = () => {
  const [data, setData] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    information: "",
    money: "",
    for_who: "",
    certificates: "",
    image: null,
    certificate_image: null,
    trainings: "",
    is_active: true,
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trainingsOptions, setTrainingsOptions] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  if (!API_BASE_URL) {
    console.error(
      "VITE_API_URL ətraf mühit dəyişəni təyin edilməyib! .env faylını yoxlayın."
    );
    toast.error("API URL təyin edilməyib! .env faylını yoxlayın.");
  }

  const API_URL = `${API_BASE_URL}/metinler/`;
  const TRAININGS_API_URL = `${API_BASE_URL}/telimler/`;

  useEffect(() => {
    fetchData();
    fetchTrainings();
  }, []);

  const fetchData = () => {
    setLoading(true);
    axios
      .get(API_URL)
      .then((response) => {
        setData(response.data.results || response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Mətinlər verisi alınamadı:", error);
        toast.error("Mətinlər yüklənmədi!");
        setLoading(false);
      });
  };

  const fetchTrainings = () => {
    axios
      .get(TRAININGS_API_URL)
      .then((response) => {
        setTrainingsOptions(response.data.results || response.data);
      })
      .catch((error) => {
        console.error("Təlimlər verisi alınamadı:", error);
        toast.error("Təlimlər yüklənmədi!");
      });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setFormData({
      ...formData,
      [name]:
        type === "checkbox" ? checked : type === "file" ? files[0] : value,
    });
  };

  const handleTrainingChange = (e) => {
    setFormData({
      ...formData,
      trainings: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSend = new FormData();
    dataToSend.append("title", formData.title);
    dataToSend.append("description", formData.description);
    dataToSend.append("information", formData.information);
    dataToSend.append("money", formData.money);
    dataToSend.append("for_who", formData.for_who);
    dataToSend.append("certificates", formData.certificates);
    dataToSend.append("trainings", formData.trainings);
    if (formData.image) dataToSend.append("image", formData.image);
    if (formData.certificate_image)
      dataToSend.append("certificate_image", formData.certificate_image);
    dataToSend.append("is_active", formData.is_active);

    setLoading(true);
    if (editingId) {
      axios
        .put(`${API_URL}${editingId}/`, dataToSend, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then(() => {
          fetchData();
          closeModal();
          toast.success("Mətin uğurla redaktə edildi!");
        })
        .catch((error) => {
          console.error("Yeniləmə uğursuz oldu:", error.response?.data);
          toast.error(
            "Yeniləmə uğursuz oldu: " + JSON.stringify(error.response?.data)
          );
          setLoading(false);
        });
    } else {
      axios
        .post(API_URL, dataToSend, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then(() => {
          fetchData();
          closeModal();
          toast.success("Yeni mətin uğurla əlavə edildi!");
        })
        .catch((error) => {
          console.error("Əlavə etmə uğursuz oldu:", error.response?.data);
          toast.error(
            "Əlavə etmə uğursuz oldu: " + JSON.stringify(error.response?.data)
          );
          setLoading(false);
        });
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      title: item.title || "",
      description: item.description || "",
      information: item.information || "",
      money: item.money || "",
      for_who: item.for_who || "",
      certificates: item.certificates || "",
      image: null,
      certificate_image: null,
      trainings: item.trainings || "",
      is_active: item.is_active !== undefined ? item.is_active : true,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Bu mətni silmək istədiyinizə əminsiniz?")) {
      setLoading(true);
      axios
        .delete(`${API_URL}${id}/`)
        .then(() => {
          fetchData();
          toast.success("Mətin uğurla silindi!");
          const totalPages = Math.ceil(data.length / itemsPerPage);
          if (currentPage > totalPages) {
            setCurrentPage(totalPages || 1);
          }
        })
        .catch((error) => {
          console.error("Silmə uğursuz oldu:", error);
          toast.error("Silmə uğursuz oldu!");
          setLoading(false);
        });
    }
  };

  const openModal = (isEdit = false, item = null) => {
    if (isEdit && item) {
      setEditingId(item.id);
      setFormData({
        title: item.title || "",
        description: item.description || "",
        information: item.information || "",
        money: item.money || "",
        for_who: item.for_who || "",
        certificates: item.certificates || "",
        image: null,
        certificate_image: null,
        trainings: item.trainings || "",
        is_active: item.is_active !== undefined ? item.is_active : true,
      });
    } else {
      setFormData({
        title: "",
        description: "",
        information: "",
        money: "",
        for_who: "",
        certificates: "",
        image: null,
        certificate_image: null,
        trainings: "",
        is_active: true,
      });
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      title: "",
      description: "",
      information: "",
      money: "",
      for_who: "",
      certificates: "",
      image: null,
      certificate_image: null,
      trainings: "",
      is_active: true,
    });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const filteredData = data.filter(
    (item) =>
      (item.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.information || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.for_who || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.certificates || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="content">
      <div className="container-fluid">
        <h1 className="text-center mb-4">Mətinlər</h1>
        {loading && (
          <div className="text-center">
            <p>Yüklənir...</p>
          </div>
        )}
        {!loading && (
          <>
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Axtar..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                style={{
                  maxWidth: "300px",
                  marginLeft: "auto",
                  display: "block",
                }}
              />
            </div>
            <div className="text-end mb-3">
              <button
                className="btn btn-primary"
                onClick={() => openModal(false)}
              >
                Yeni Mətn Əlavə Et
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Mətinlər Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "100px" }}>Şəkil</th>
                        <th style={{ minWidth: "150px" }}>Başlıq</th>
                        <th style={{ minWidth: "200px" }}>Açıqlama</th>
                        <th style={{ minWidth: "200px" }}>Məlumat</th>
                        <th style={{ minWidth: "100px" }}>Pul</th>
                        <th style={{ minWidth: "150px" }}>Kimə</th>
                        <th style={{ minWidth: "200px" }}>Sertifikatlar</th>
                        <th style={{ minWidth: "100px" }}>Sertifikat Şəkli</th>
                        <th style={{ minWidth: "150px" }}>Təlimlər</th>
                        <th style={{ minWidth: "200px" }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>
                            {item.image ? (
                              <img
                                src={item.image}
                                alt="Şəkil"
                                style={{
                                  width: "50px",
                                  height: "50px",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              "Şəkil yoxdur"
                            )}
                          </td>
                          <td className="text-truncate">{item.title}</td>
                          <td className="text-truncate">
                            {truncateText(item.description)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.information)}
                          </td>
                          <td className="text-truncate">{item.money || "-"}</td>
                          <td className="text-truncate">
                            {truncateText(item.for_who)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.certificates) || "-"}
                          </td>
                          <td>
                            {item.certificate_image ? (
                              <img
                                src={item.certificate_image}
                                alt="Sertifikat Şəkli"
                                style={{
                                  width: "50px",
                                  height: "50px",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              "Şəkil yoxdur"
                            )}
                          </td>
                          <td className="text-truncate">
                            {trainingsOptions.find(
                              (t) => t.id === item.trainings
                            )?.title || "-"}
                          </td>
                          <td>
                            <button
                              className="btn btn-warning btn-sm"
                              onClick={() => handleEdit(item)}
                              title="Redaktə Et"
                            >
                              <i class="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button
                              className="btn btn-danger btn-sm ml-2"
                              onClick={() => handleDelete(item.id)}
                              title="Sil"
                            >
                              <i class="fa-solid fa-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {data.length > 0 && (
                  <div className="d-flex justify-content-center mt-4">
                    <nav>
                      <ul className="pagination">
                        <li
                          className={`page-item ${
                            currentPage === 1 ? "disabled" : ""
                          }`}
                        >
                          <button
                            className="page-link"
                            onClick={handlePrevPage}
                          >
                            Əvvəlki
                          </button>
                        </li>
                        {pageNumbers.map((number) => (
                          <li
                            key={number}
                            className={`page-item ${
                              currentPage === number ? "active" : ""
                            }`}
                          >
                            <button
                              className="page-link"
                              onClick={() => handlePageChange(number)}
                            >
                              {number}
                            </button>
                          </li>
                        ))}
                        <li
                          className={`page-item ${
                            currentPage === totalPages ? "disabled" : ""
                          }`}
                        >
                          <button
                            className="page-link"
                            onClick={handleNextPage}
                          >
                            Sonrakı
                          </button>
                        </li>
                      </ul>
                    </nav>
                  </div>
                )}
              </div>
            </div>

            <Modal
              isOpen={isModalOpen}
              onRequestClose={closeModal}
              style={{
                content: {
                  top: "50%",
                  left: "50%",
                  right: "auto",
                  bottom: "auto",
                  marginRight: "-50%",
                  transform: "translate(-50%, -50%)",
                  width: "90%",
                  maxWidth: "700px",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  padding: "25px",
                  borderRadius: "12px",
                  backgroundColor: "#ffffff",
                  boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
                  border: "none",
                },
                overlay: {
                  backgroundColor: "rgba(0, 0, 0, 0.6)",
                },
              }}
            >
              <h2
                className="mb-4 text-center"
                style={{ color: "#333", fontSize: "24px", fontWeight: "600" }}
              >
                {editingId ? "Mətni Redaktə Et" : "Yeni Mətn Əlavə Et"}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Başlıq
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Açıqlama
                  </label>
                  <textarea
                    className="form-control"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Məlumat
                  </label>
                  <textarea
                    className="form-control"
                    name="information"
                    value={formData.information}
                    onChange={handleInputChange}
                    rows="3"
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Pul
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    name="money"
                    value={formData.money}
                    onChange={handleInputChange}
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Kimə
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="for_who"
                    value={formData.for_who}
                    onChange={handleInputChange}
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Sertifikatlar
                  </label>
                  <textarea
                    className="form-control"
                    name="certificates"
                    value={formData.certificates}
                    onChange={handleInputChange}
                    rows="3"
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Şəkil
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    name="image"
                    onChange={handleInputChange}
                    style={{ borderRadius: "8px", padding: "4px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Sertifikat Şəkli
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    name="certificate_image"
                    onChange={handleInputChange}
                    style={{ borderRadius: "8px", padding: "4px" }}
                  />
                </div>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Təlimlər
                  </label>
                  <select
                    className="form-control"
                    name="trainings"
                    value={formData.trainings}
                    onChange={handleTrainingChange}
                    style={{ borderRadius: "8px", padding: "4px" }}
                  >
                    <option value="">Təlim seçin</option>
                    {trainingsOptions.map((training) => (
                      <option key={training.id} value={training.id}>
                        {training.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <div className="form-check ms-2">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      name="is_active"
                      checked={formData.is_active}
                      onChange={handleInputChange}
                    />
                    <label
                      className="form-check-label ms-2"
                      style={{ color: "#444" }}
                    >
                      Aktivdir
                    </label>
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-4 mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                    style={{ padding: "10px 20px", borderRadius: "8px" }}
                  >
                    {loading
                      ? "Göndərilir..."
                      : editingId
                      ? "Yadda Saxla"
                      : "Əlavə Et"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary mx-2"
                    onClick={closeModal}
                    style={{ padding: "10px 20px", borderRadius: "8px" }}
                  >
                    Bağla
                  </button>
                </div>
              </form>
            </Modal>
          </>
        )}
      </div>
    </div>
  );
};

export default Metinler;

*/