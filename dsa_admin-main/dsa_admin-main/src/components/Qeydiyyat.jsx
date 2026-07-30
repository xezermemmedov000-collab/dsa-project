import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "react-modal";

Modal.setAppElement("#root");

const Qeydiyyat = () => {
  const [data, setData] = useState([]);
  const [trainings, setTrainings] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    event_date: "",
    referral_code: "",
    training: "",
    session: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const API_URL = `${API_BASE_URL}/sessiyaqeydiyyati/`;
  const TRAININGS_URL = `${API_BASE_URL}/telimler/`;
  const SESSIONS_URL = `${API_BASE_URL}/sessiyalar/`;

  useEffect(() => {
    fetchData();
    fetchTrainings();
    fetchSessions();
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
        console.error("Sessiya qeydiyyatı verisi alınamadı:", error);
        toast.error("Verilər yüklənə bilmədi!");
        setLoading(false);
      });
  };

  const fetchTrainings = () => {
    axios
      .get(TRAININGS_URL)
      .then((response) => {
        setTrainings(response.data.results || response.data);
      })
      .catch((error) => {
        console.error("Təlimlər alınamadı:", error);
        toast.error("Təlimlər yüklənə bilmədi!");
      });
  };

  const fetchSessions = () => {
    axios
      .get(SESSIONS_URL)
      .then((response) => {
        setSessions(response.data.results || response.data);
      })
      .catch((error) => {
        console.error("Sessiyalar alınamadı:", error);
        toast.error("Sessiyalar yüklənə bilmədi!");
      });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSend = {
      ...formData,
      training: parseInt(formData.training) || null,
      session: parseInt(formData.session) || null,
    };
    setLoading(true);

    const request = editingId
      ? axios.put(`${API_URL}${editingId}/`, dataToSend)
      : axios.post(API_URL, dataToSend);

    request
      .then(() => {
        fetchData();
        closeModal();
        toast.success(editingId ? "Qeydiyyat yeniləndi!" : "Yeni qeydiyyat əlavə edildi!");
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
      full_name: item.full_name || "",
      email: item.email || "",
      phone: item.phone || "",
      event_date: item.event_date || "",
      referral_code: item.referral_code || "",
      training: item.training?.toString() || "",
      session: item.session?.toString() || "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Bu qeydiyyatı silmək istədiyinizə əminsiniz?")) {
      setLoading(true);
      axios
        .delete(`${API_URL}${id}/`)
        .then(() => {
          fetchData();
          toast.success("Qeydiyyat silindi!");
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
        full_name: "",
        email: "",
        phone: "",
        event_date: "",
        referral_code: "",
        training: "",
        session: "",
      });
      setEditingId(null);
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      full_name: "",
      email: "",
      phone: "",
      event_date: "",
      referral_code: "",
      training: "",
      session: "",
    });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  // Helper functions to get training and session details
  const getTrainingTitle = (trainingId) => {
    const training = trainings.find((t) => t.id === trainingId);
    return training ? training.title : "-";
  };

  const getSessionInfo = (sessionId) => {
    const session = sessions.find((s) => s.id === sessionId);
    return session ? `${session.session_number || "-"} - ${session.date || "-"}` : "-";
  };

  const filteredData = data
    .filter((item) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        (item.full_name || "").toLowerCase().includes(searchLower) ||
        (item.email || "").toLowerCase().includes(searchLower) ||
        (item.phone || "").toLowerCase().includes(searchLower) ||
        (item.event_date || "").toLowerCase().includes(searchLower) ||
        (item.referral_code || "").toLowerCase().includes(searchLower) ||
        getTrainingTitle(item.training).toLowerCase().includes(searchLower) ||
        getSessionInfo(item.session).toLowerCase().includes(searchLower)
      );
    })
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

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="content">
      <div className="container-fluid">
        <h1 className="text-center mb-4">Sessiya Qeydiyyatları</h1>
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
                Yeni Sessiya Qeydiyyatı Əlavə Et
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Sessiya Qeydiyyat Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "200px" }}>Tam Ad</th>
                        <th style={{ minWidth: "200px" }}>Email</th>
                        <th style={{ minWidth: "150px" }}>Telefon</th>
                        <th style={{ minWidth: "150px" }}>Tədbir Tarixi</th>
                        <th style={{ minWidth: "150px" }}>Referral Kod</th>
                        <th style={{ minWidth: "200px" }}>Təlim</th>
                        <th style={{ minWidth: "150px" }}>Sessiya</th>
                        <th style={{ minWidth: "200px" }}>Yaradılma Tarixi</th>
                        <th style={{ minWidth: "200px" }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td>{truncateText(item.id?.toString(), 20)}</td>
                          <td className="text-truncate">{truncateText(item.full_name, 20)}</td>
                          <td className="text-truncate">{truncateText(item.email, 20)}</td>
                          <td className="text-truncate">{truncateText(item.phone, 20)}</td>
                          <td className="text-truncate">{truncateText(item.event_date, 20)}</td>
                          <td className="text-truncate">{truncateText(item.referral_code, 20)}</td>
                          <td className="text-truncate">{truncateText(getTrainingTitle(item.training), 20)}</td>
                          <td className="text-truncate">{truncateText(getSessionInfo(item.session), 20)}</td>
                          <td className="text-truncate">{truncateText(new Date(item.created_at).toLocaleDateString("az-AZ"), 20)}</td>
                          <td>
                            <button
                              className="btn btn-warning btn-sm"
                              onClick={() => handleEdit(item)}
                              title="Redaktə Et"
                            >
                              <i className="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button
                              className="btn btn-danger btn-sm ml-2"
                              onClick={() => handleDelete(item.id)}
                              title="Sil"
                            >
                              <i className="fa-solid fa-trash"></i>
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
                {editingId ? "Sessiya Qeydiyyatını Redaktə Et" : "Yeni Sessiya Qeydiyyatı Əlavə Et"}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Tam Ad
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="full_name"
                    value={formData.full_name}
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
                    Təlim
                  </label>
                  <select
                    className="form-control"
                    name="training"
                    value={formData.training}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  >
                    <option value="" disabled>
                      Təlim seçin
                    </option>
                    {trainings.map((training) => (
                      <option key={training.id} value={training.id}>
                        {training.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Sessiya
                  </label>
                  <select
                    className="form-control"
                    name="session"
                    value={formData.session}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  >
                    <option value="" disabled>
                      Sessiya seçin
                    </option>
                    {sessions.map((session) => (
                      <option key={session.id} value={session.id}>
                        {session.session_number || session.id} - {session.date || "-"}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Tədbir Tarixi
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    name="event_date"
                    value={formData.event_date}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Referral Kod
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="referral_code"
                    value={formData.referral_code}
                    onChange={handleInputChange}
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
                    {loading ? "Göndərilir..." : editingId ? "Yadda Saxla" : "Əlavə Et"}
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
    </div>
  );
};

export default Qeydiyyat;