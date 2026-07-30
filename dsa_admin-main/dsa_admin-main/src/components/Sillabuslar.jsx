import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "react-modal";

Modal.setAppElement("#root");

const Sillabuslar = () => {
  const [data, setData] = useState([]);
  const [telimler, setTelimler] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    label: "",
    information: "",
    metinler: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    Promise.all([fetchData(), fetchTelimler()]).catch((error) =>
      console.error("Bir hata oluştu:", error)
    );
  }, []);

  const fetchData = () => {
    setLoading(true);
    return axios
      .get(`${API_BASE_URL}/sillabuslar/`)
      .then((response) => {
        setData(response.data.results || response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Sillabuslar verisi alınamadı:", error);
        toast.error("Verilər yüklənə bilmədi!");
        setLoading(false);
      });
  };

  const fetchTelimler = () => {
    return axios
      .get(`${API_BASE_URL}/metinler/`)
      .then((response) => {
        const data = response.data.results || response.data;
        const formattedTelimler = Array.isArray(data)
          ? data.map((item) => ({
              id: item.id || item.metinler_id,
              name: item.name || item.title || "Naməlum Telim",
            }))
          : [];
        setTelimler(formattedTelimler);
      })
      .catch((error) => {
        console.error("Telimlər alınamadı:", error);
        toast.error("Telimlər yüklənə bilmədi!");
        setTelimler([]);
      });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSend = {
      title: formData.title,
      description: formData.description,
      label: formData.label,
      information: formData.information,
      metinler: parseInt(formData.metinler) || null,
    };
    setLoading(true);

    const request = editingId
      ? axios.put(`${API_BASE_URL}/sillabuslar/${editingId}/`, dataToSend)
      : axios.post(`${API_BASE_URL}/sillabuslar/`, dataToSend);

    request
      .then(() => {
        fetchData();
        closeModal();
        toast.success(editingId ? "Sillabus yeniləndi!" : "Yeni sillabus əlavə edildi!");
      })
      .catch((error) => {
        console.error(`${editingId ? "Yeniləmə" : "Əlavə etmə"} uğursuz:`, error.response?.data);
        toast.error(
          `${editingId ? "Yeniləmə" : "Əlavə etmə"} uğursuz: ` +
            JSON.stringify(error.response?.data)
        );
        setLoading(false);
      });
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      title: item.title || "",
      description: item.description || "",
      label: item.label || "",
      information: item.information || "",
      metinler: item.metinler ? item.metinler.toString() : "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Bu sillabusu silmək istədiyinizə əminsiniz?")) {
      setLoading(true);
      axios
        .delete(`${API_BASE_URL}/sillabuslar/${id}/`)
        .then(() => {
          fetchData();
          toast.success("Sillabus silindi!");
          const totalPages = Math.ceil(data.length / itemsPerPage);
          if (currentPage > totalPages) {
            setCurrentPage(totalPages || 1);
          }
        })
        .catch((error) => {
          console.error("Silmə uğursuz:", error);
          toast.error("Silmə uğursuz!");
          setLoading(false);
        });
    }
  };

  const openModal = (isEdit = false, item = null) => {
    if (isEdit && item) {
      handleEdit(item);
    } else {
      setFormData({
        title: "",
        description: "",
        label: "",
        information: "",
        metinler: "",
      });
      setEditingId(null);
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      title: "",
      description: "",
      label: "",
      information: "",
      metinler: "",
    });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  const getTelimName = (metinlerId) => {
    const telim = telimler.find((t) => t.id === metinlerId);
    return telim ? telim.name : "-";
  };

  const filteredData = data.filter(
    (item) =>
      (item.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.label || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.information || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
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
        <h1 className="text-center mb-4">Sillabuslar</h1>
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
                Yeni Sillabus Əlavə Et
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Sillabuslar Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "150px" }}>Başlıq</th>
                        <th style={{ minWidth: "150px" }}>Təlim</th>
                        <th style={{ minWidth: "100px" }}>Etiket</th>
                        <th style={{ minWidth: "200px" }}>Açıqlama</th>
                        <th style={{ minWidth: "200px" }}>Məlumat</th>
                        <th style={{ minWidth: "150px" }}>Tarix</th>
                        <th style={{ minWidth: "200px" }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td>{truncateText(item.id.toString(), 20)}</td>
                          <td className="text-truncate">{truncateText(item.title, 20)}</td>
                          <td className="text-truncate">{truncateText(getTelimName(item.metinler), 20)}</td>
                          <td className="text-truncate">{truncateText(item.label, 20)}</td>
                          <td className="text-truncate">{truncateText(item.description, 20)}</td>
                          <td className="text-truncate">{truncateText(item.information, 20)}</td>
                          <td className="text-truncate">
                            {truncateText(new Date(item.created_at).toLocaleDateString("az-AZ"), 20)}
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
                          className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
                        >
                          <button className="page-link" onClick={handlePrevPage}>
                            Əvvəlki
                          </button>
                        </li>
                        {pageNumbers.map((number) => (
                          <li
                            key={number}
                            className={`page-item ${currentPage === number ? "active" : ""}`}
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
                          className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}
                        >
                          <button className="page-link" onClick={handleNextPage}>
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
                {editingId ? "Sillabus Redaktə Et" : "Yeni Sillabus Əlavə Et"}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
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
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Təlim
                  </label>
                  <select
                    className="form-control"
                    name="metinler"
                    value={formData.metinler}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "4px" }}
                  >
                    <option value="">Təlim seçin</option>
                    {telimler.map((telim) => (
                      <option key={telim.id} value={telim.id}>
                        {telim.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Etiket
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="label"
                    value={formData.label}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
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
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Məlumat
                  </label>
                  <textarea
                    className="form-control"
                    name="information"
                    value={formData.information}
                    onChange={handleInputChange}
                    rows="3"
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="d-flex justify-content-end gap-4 mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                    style={{ padding: "10px 20px", borderRadius: "8px" }}
                  >
                    {loading ? "Göndərilir..." : editingId ? "Yadda Saxla" : "Əlavə Et"}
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

export default Sillabuslar;