import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "react-modal";

Modal.setAppElement("#root");

const Telimler = () => {
  const [data, setData] = useState([]);
  const [formData, setFormData] = useState({
    bootcamp_type: "",
    title: "",
    order: "",
    is_active: true,
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [bootcampTypes, setBootcampTypes] = useState([]);
  const [bootcampTypesLoading, setBootcampTypesLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  if (!API_BASE_URL) {
    console.error(
      "VITE_API_URL ətraf mühit dəyişəni təyin edilməyib! .env faylını yoxlayın."
    );
    toast.error("API URL təyin edilməyib! .env faylını yoxlayın.");
  }

  const API_URL = `${API_BASE_URL}/telimler/`;
  const BOOTCAMP_API_URL = `${API_BASE_URL}/bootcamps/`;

  useEffect(() => {
    fetchData();
    fetchBootcampTypes();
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
        console.error("Təlimlər verisi alınamadı:", error);
        toast.error("Təlimlər yüklənmədi!");
        setLoading(false);
      });
  };

  const fetchBootcampTypes = () => {
    setBootcampTypesLoading(true);
    axios
      .get(BOOTCAMP_API_URL)
      .then((response) => {
        const data = response.data.results || response.data;
        const allTypes = [];
        
        // Bootcamp tipləri olanları əlavə et
        data.forEach((bootcamp) => {
          if (bootcamp.bootcamp_tipi && bootcamp.bootcamp_tipi.length > 0) {
            bootcamp.bootcamp_tipi.forEach((type) => {
              if (type && type.id && type.name) {
                allTypes.push(type);
              }
            });
          } else {
            // Bootcamp tipi olmayanları "General" kimi əlavə et
            allTypes.push({
              id: `bootcamp_${bootcamp.id}`,
              name: bootcamp.name,
              isGeneralBootcamp: true
            });
          }
        });
        
        setBootcampTypes(allTypes);
        setBootcampTypesLoading(false);
      })
      .catch((error) => {
        console.error("Bootcamp tipləri alınamadı:", error);
        toast.error("Bootcamp tipləri yüklənmədi!");
        setBootcampTypesLoading(false);
      });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const selectedBootcampType = bootcampTypes.find(type => type.id.toString() === formData.bootcamp_type);
    const dataToSend = {
      bootcamp_tipi: selectedBootcampType?.isGeneralBootcamp ? null : parseInt(formData.bootcamp_type) || 0,
      title: formData.title,
      order: parseInt(formData.order) || 0,
      is_active: formData.is_active,
    };
    setLoading(true);
    if (editingId) {
      axios
        .put(`${API_URL}${editingId}/`, dataToSend)
        .then(() => {
          fetchData();
          closeModal();
          toast.success("Təlim uğurla güncelləndi!");
        })
        .catch((error) => {
          console.error("Güncəlləmə uğursuz oldu:", error.response?.data);
          toast.error(
            "Güncəlləmə uğursuz oldu: " + JSON.stringify(error.response?.data)
          );
          setLoading(false);
        });
    } else {
      axios
        .post(API_URL, dataToSend)
        .then(() => {
          fetchData();
          closeModal();
          toast.success("Yeni təlim uğurla əlavə edildi!");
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
      bootcamp_type: item.bootcamp_tipi ? String(item.bootcamp_tipi) : "",
      title: item.title || "",
      order: item.order || "",
      is_active: item.is_active !== undefined ? item.is_active : true,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Bu təlimi silmək istədiyinizə əminsiniz?")) {
      setLoading(true);
      axios
        .delete(`${API_URL}${id}/`)
        .then(() => {
          fetchData();
          toast.success("Təlim uğurla silindi!");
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
        bootcamp_type: String(item.bootcamp_tipi) || "",
        title: item.title || "",
        order: item.order || "",
        is_active: item.is_active !== undefined ? item.is_active : true,
      });
    } else {
      setFormData({
        bootcamp_type: "",
        title: "",
        order: "",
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
      bootcamp_type: "",
      title: "",
      order: "",
      is_active: true,
    });
  };

  const truncateText = (text, maxLength = 50) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const filteredData = data.filter((item) =>
    (item.title || "").toLowerCase().includes(searchTerm.toLowerCase())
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
        <h1 className="text-center mb-4">Təlimlər</h1>
        {loading && (
          <div className="text-center">
            <p>Yüklənir...</p>
          </div>
        )}
        {!loading && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <button
                className="btn btn-primary"
                onClick={() => openModal(false)}
                disabled={bootcampTypesLoading}
              >
                Yeni Təlim Əlavə Et
              </button>
              <div
                className="input-group"
                style={{ maxWidth: "300px", marginRight: "10px" }}
              >
                <input
                  type="text"
                  className="form-control"
                  placeholder="Axtar..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ borderRadius: "8px", padding: "8px" }}
                />
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Təlimlər Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "150px" }}>Bootcamp Seviyesi</th>
                        <th style={{ minWidth: "150px" }}>Başlıq</th>
                        <th style={{ minWidth: "100px" }}>Sıra</th>
                        <th style={{ minWidth: "100px" }}>Aktiv</th>
                        <th style={{ minWidth: "200px" }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>
                            {(() => {
                              if (!item.bootcamp_tipi) {
                                // Bootcamp tipi olmayan təlimlər üçün
                                return "General";
                              }
                              const bootcampType = bootcampTypes.find(
                                (type) => type.id === item.bootcamp_tipi
                              );
                              return bootcampType?.name || "-";
                            })()}
                          </td>
                          <td className="text-truncate">{item.title}</td>
                          <td>{item.order}</td>
                          <td>{item.is_active ? "Bəli" : "Xeyr"}</td>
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
                {editingId ? "Təlimi Redaktə Et" : "Yeni Təlim Əlavə Et"}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Bootcamp Seviyesi
                  </label>
                  <select
                    className="form-control"
                    name="bootcamp_type"
                    value={formData.bootcamp_type}
                    onChange={handleInputChange}
                    required
                    disabled={bootcampTypesLoading}
                    style={{ borderRadius: "8px", padding: "8px" }}
                  >
                    <option value="">Bootcamp Seviyesi seçin</option>
                    {bootcampTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                  {bootcampTypesLoading && (
                    <small className="text-muted">Yüklənir...</small>
                  )}
                </div>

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
                    Sıra
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    name="order"
                    value={formData.order}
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
                    Aktiv
                  </label>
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
                    disabled={loading || bootcampTypesLoading}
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
                    className="btn btn-secondary"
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

export default Telimler;
