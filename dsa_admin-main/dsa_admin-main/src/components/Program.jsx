import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import Modal from "react-modal";
import "react-toastify/dist/ReactToastify.css";

Modal.setAppElement("#root");

const Program = () => {
  const [data, setData] = useState([]);
  const [formData, setFormData] = useState({ email: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const API_URL = `${API_BASE_URL}/emailsubscription/`;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(API_URL);
      setData(response.data.results || response.data);
    } catch (error) {
      console.error("E-poçt abunəlikləri alınarkən xəta:", error);
      toast.error("E-poçt abunəlikləri yüklənə bilmədi!");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    if (!formData.email.trim()) {
      toast.error("E-poçt tələb olunur!");
      return false;
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      toast.error("E-poçt formatı yanlışdır!");
      return false;
    }
    return true;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    const dataToSend = { email: formData.email };

    try {
      const request = editingId
        ? axios.put(`${API_URL}${editingId}/`, dataToSend)
        : axios.post(API_URL, dataToSend);

      await request;
      await fetchData();
      closeModal();
      toast.success(
        editingId
          ? "E-poçt abunəliyi yeniləndi!"
          : "E-poçt abunəliyi əlavə edildi!"
      );
    } catch (error) {
      console.error(
        `${editingId ? "Yeniləmə" : "Əlavə etmə"} uğursuz:`,
        error.response?.data
      );
      const errorMessage =
        error.response?.data?.email?.[0] ||
        `E-poçt abunəliyi ${editingId ? "yenilənə" : "əlavə oluna"} bilmədi`;
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({ email: item.email });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bu e-poçt abunəliyini silmək istədiyinizə əminsiniz?")) {
      setLoading(true);
      try {
        await axios.delete(`${API_URL}${id}/`);
        await fetchData();
        toast.success("E-poçt abunəliyi silindi!");
        const totalPages = Math.ceil((data.length - 1) / itemsPerPage);
        if (currentPage > totalPages && totalPages > 0) {
          setCurrentPage(totalPages);
        }
      } catch (error) {
        console.error("Silmə uğursuz:", error);
        toast.error("E-poçt abunəliyi silinə bilmədi!");
      } finally {
        setLoading(false);
      }
    }
  };

  const openModal = (isEdit = false, item = null) => {
    if (isEdit && item) {
      handleEdit(item);
    } else {
      setFormData({ email: "" });
      setEditingId(null);
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ email: "" });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  const filteredData = data
    .filter((item) =>
      (item.email || "").toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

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

  // Smart pagination with ellipsis
  const getPageNumbers = () => {
    const delta = 2; // Number of pages to show on each side of current page
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  return (
    <div className="content">
      <div className="container-fluid">
        <h1 className="text-center mb-4">E-poçt Abunəlikləri</h1>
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
                placeholder="E-poçt ilə axtar..."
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
                Yeni E-poçt Əlavə Et
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">E-poçt Abunəlik Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "200px" }}>E-poçt</th>
                        <th style={{ minWidth: "200px" }}>Program</th>
                        <th style={{ minWidth: "200px" }}>Yaradılma Tarixi</th>
                        <th style={{ minWidth: "200px" }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td>{truncateText(item.id.toString(), 20)}</td>
                          <td className="text-truncate">
                            {truncateText(item.email, 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.program, 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(
                              new Date(item.created_at).toLocaleDateString("az-AZ"),
                              20
                            )}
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
                    <nav style={{ overflowX: 'auto', maxWidth: '100%' }}>
                      <ul className="pagination" style={{ 
                        flexWrap: 'nowrap', 
                        margin: 0,
                        minWidth: 'fit-content'
                      }}>
                        <li
                          className={`page-item ${
                            currentPage === 1 ? "disabled" : ""
                          }`}
                        >
                          <button
                            className="page-link"
                            onClick={handlePrevPage}
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            <span className="d-none d-sm-inline">Əvvəlki</span>
                            <span className="d-sm-none">‹</span>
                          </button>
                        </li>
                        {getPageNumbers().map((number, index) => (
                          <li
                            key={index}
                            className={`page-item ${
                              currentPage === number ? "active" : ""
                            } ${number === '...' ? 'disabled' : ''}`}
                          >
                            {number === '...' ? (
                              <span className="page-link">
                                ...
                              </span>
                            ) : (
                              <button
                                className="page-link"
                                onClick={() => handlePageChange(number)}
                              >
                                {number}
                              </button>
                            )}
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
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            <span className="d-none d-sm-inline">Sonrakı</span>
                            <span className="d-sm-none">›</span>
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
                  maxWidth: "500px",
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
                {editingId
                  ? "E-poçt Abunəliyini Redaktə Et"
                  : "Yeni E-poçt Abunəliyi Əlavə Et"}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    E-poçt
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="E-poçt daxil edin"
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="d-flex justify-content-end gap-4 mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                    style={{ borderRadius: "8px", padding: "10px 20px" }}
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
                    style={{ borderRadius: "8px", padding: "10px 20px" }}
                  >
                    Bağla
                  </button>
                </div>
              </form>
            </Modal>
          </>
        )}
      </div>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />
    </div>
  );
};

export default Program;
