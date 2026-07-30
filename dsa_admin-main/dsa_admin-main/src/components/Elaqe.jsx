import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "react-modal";

Modal.setAppElement("#root");

const Elaqe = () => {
  const [data, setData] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    email: "",
    phone: "",
    message: "",
    category: "Data Science Bootcamp",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const API_URL = `${API_BASE_URL}/elaqe/`;

  const categories = [
    "Data Science Bootcamp",
    "SPSS Modeler Bootcamp",
    "Kredit-Risk Analitikası",
    "Korporativ Təlimlər",
    "Data ilə əlaqəli işçi axtarırsınız",
    "Ödənişli proyekt köməyi",
    "Ödənişsiz proyekt köməyi",
  ];

  useEffect(() => {
    fetchData();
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
        console.error("Əlaqə verisi alınamadı:", error);
        toast.error("Verilər yüklənə bilmədi!");
        setLoading(false);
      });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSend = { ...formData };
    setLoading(true);

    const request = editingId
      ? axios.put(`${API_URL}${editingId}/`, dataToSend)
      : axios.post(API_URL, dataToSend);

    request
      .then(() => {
        fetchData();
        closeModal();
        toast.success(editingId ? "Əlaqə yeniləndi!" : "Yeni əlaqə əlavə edildi!");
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
      name: item.name || "",
      surname: item.surname || "",
      email: item.email || "",
      phone: item.phone || "",
      message: item.message || "",
      category: item.category || "Data Science Bootcamp",
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Bu əlaqəni silmək istədiyinizə əminsiniz?")) {
      setLoading(true);
      axios
        .delete(`${API_URL}${id}/`)
        .then(() => {
          fetchData();
          toast.success("Əlaqə silindi!");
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
        name: "",
        surname: "",
        email: "",
        phone: "",
        message: "",
        category: "Data Science Bootcamp",
      });
      setEditingId(null);
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      name: "",
      surname: "",
      email: "",
      phone: "",
      message: "",
      category: "Data Science Bootcamp",
    });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  const filteredData = useMemo(() => {
    return data
      .filter((item) => {
        const searchLower = searchTerm.toLowerCase();
        return (
          (item.name || "").toLowerCase().includes(searchLower) ||
          (item.surname || "").toLowerCase().includes(searchLower) ||
          (item.email || "").toLowerCase().includes(searchLower) ||
          (item.phone || "").toLowerCase().includes(searchLower) ||
          (item.message || "").toLowerCase().includes(searchLower) ||
          (item.category || "").toLowerCase().includes(searchLower)
        );
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }, [data, searchTerm]);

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
        <h1 className="text-center mb-4">Əlaqələr</h1>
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
                Yeni Əlaqə Əlavə Et
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Əlaqə Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "150px" }}>Ad</th>
                        <th style={{ minWidth: "150px" }}>Soyad</th>
                        <th style={{ minWidth: "200px" }}>Email</th>
                        <th style={{ minWidth: "150px" }}>Telefon</th>
                        <th style={{ minWidth: "200px" }}>Mesaj</th>
                        <th style={{ minWidth: "200px" }}>Kateqoriya</th>
                        <th style={{ minWidth: "200px" }}>Yaradılma Tarixi</th>
                        <th style={{ minWidth: "200px" }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td>{truncateText(item.id.toString(), 20)}</td>
                          <td className="text-truncate">{truncateText(item.name, 20)}</td>
                          <td className="text-truncate">{truncateText(item.surname, 20)}</td>
                          <td className="text-truncate">{truncateText(item.email, 20)}</td>
                          <td className="text-truncate">{truncateText(item.phone, 20)}</td>
                          <td className="text-truncate">{truncateText(item.message, 20)}</td>
                          <td className="text-truncate">{truncateText(item.category, 20)}</td>
                          <td className="text-truncate">{truncateText(new Date(item.created_at).toLocaleDateString("az-AZ"), 20)}</td>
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
                {editingId ? "Əlaqəni Redaktə Et" : "Yeni Əlaqə Əlavə Et"}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Ad
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Soyad
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="surname"
                    value={formData.surname}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Email
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Telefon
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Mesaj
                  </label>
                  <textarea
                    className="form-control"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows="3"
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Kateqoriya
                  </label>
                  <select
                    className="form-control"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "4px" }}
                  >
                    {categories.map((category, index) => (
                      <option key={index} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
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

export default Elaqe;