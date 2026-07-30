import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "react-modal";

Modal.setAppElement("#root");

const Sessiyalar = () => {
  const [data, setData] = useState([]);
  const [metinlerOptions, setMetinlerOptions] = useState([]);
  const [formData, setFormData] = useState({
    session_number: "",
    date: "",
    hour: "",
    metinler: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

const API_BASE_URL = import.meta.env.VITE_API_URL;
  const API_URL = `${API_BASE_URL}/sessiyalar/`;
  const METINLER_API_URL = `${API_BASE_URL}/metinler/`;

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
    Promise.all([fetchData(), fetchMetinler()]).catch((error) =>
      console.error("Bir hata oluştu:", error)
    );
  }, []);

  const fetchData = () => {
    setLoading(true);
    fetchAllPages(API_URL)
      .then((allResults) => {
        setData(allResults);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Sessiyalar verisi alınamadı:", error);
        toast.error("Verilər yüklənə bilmədi!");
        setLoading(false);
      });
  };

  const fetchMetinler = () => {
    fetchAllPages(METINLER_API_URL)
      .then((allResults) => {
        const formattedMetinler = Array.isArray(allResults)
          ? allResults.map((item) => ({
              id: item.id,
              title: item.title || "Naməlum Metin",
            }))
          : [];
        setMetinlerOptions(formattedMetinler);
      })
      .catch((error) => {
        console.error("Metinlər alınamadı:", error);
        toast.error("Metinlər yüklənə bilmədi!");
        setMetinlerOptions([]);
      });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSend = {
      session_number: parseInt(formData.session_number) || 0,
      date: formData.date,
      hour: formData.hour,
      metinler: parseInt(formData.metinler) || null,
    };
    setLoading(true);

    const request = editingId
      ? axios.put(`${API_URL}${editingId}/`, dataToSend)
      : axios.post(API_URL, dataToSend);

    request
      .then(() => {
        fetchData();
        closeModal();
        toast.success(
          editingId ? "Sessiya yeniləndi!" : "Yeni sessiya əlavə edildi!"
        );
      })
      .catch((error) => {
        console.error(
          `${editingId ? "Yeniləmə" : "Əlavə etmə"} uğursuz:`,
          error.response?.data
        );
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
      session_number: item.session_number.toString() || "",
      date: item.date || "",
      hour: item.hour || "",
      metinler: item.metinler ? item.metinler.toString() : "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Bu sessiyanı silmək istədiyinizə əminsiniz?")) {
      setLoading(true);
      axios
        .delete(`${API_URL}${id}/`)
        .then(() => {
          fetchData();
          toast.success("Sessiya silindi!");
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
        session_number: "",
        date: "",
        hour: "",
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
      session_number: "",
      date: "",
      hour: "",
      metinler: "",
    });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  const getMetinTitle = (metinlerId) => {
    const metin = metinlerOptions.find((m) => m.id === metinlerId);
    return metin ? metin.title : "-";
  };

  const filteredData = data.filter(
    (item) =>
      item.session_number.toString().includes(searchTerm) ||
      (item.date || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.hour || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      getMetinTitle(item.metinler)
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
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
        <h1 className="text-center mb-4"> sessiyalar</h1>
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
                Yeni Sessiya Əlavə Et
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Sessiyalar Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "100px" }}>Sessiya Nömrəsi</th>
                        <th style={{ minWidth: "150px" }}>Tarix</th>
                        <th style={{ minWidth: "100px" }}>Saat</th>
                        <th style={{ minWidth: "150px" }}>Təlim</th>
                        <th style={{ minWidth: "150px" }}>Yaradılma Tarixi</th>
                        <th style={{ minWidth: "100px" }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td>{truncateText(item.id.toString(), 20)}</td>
                          <td className="text-truncate">
                            {truncateText(item.session_number.toString(), 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.date, 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.hour, 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(getMetinTitle(item.metinler), 20)}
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
                {editingId ? "Sessiya Redaktə Et" : "Yeni Sessiya Əlavə Et"}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Sessiya Nömrəsi
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    name="session_number"
                    value={formData.session_number}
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
                    Tarix
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    name="date"
                    value={formData.date}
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
                    Saat
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    name="hour"
                    value={formData.hour}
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
                    {metinlerOptions.map((metin) => (
                      <option key={metin.id} value={metin.id}>
                        {metin.title}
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

export default Sessiyalar;
//bura
/*
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "react-modal";

Modal.setAppElement("#root");

const Sessiyalar = () => {
  const [data, setData] = useState([]);
  const [metinlerOptions, setMetinlerOptions] = useState([]);
  const [formData, setFormData] = useState({
    session_number: "",
    date: "",
    hour: "",
    metinler: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const API_URL = `${API_BASE_URL}/sessiyalar/`;
  const METINLER_API_URL = `${API_BASE_URL}/metinler/`;

  useEffect(() => {
    Promise.all([fetchData(), fetchMetinler()]).catch((error) =>
      console.error("Bir hata oluştu:", error)
    );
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
        console.error("Sessiyalar verisi alınamadı:", error);
        toast.error("Verilər yüklənə bilmədi!");
        setLoading(false);
      });
  };

  const fetchMetinler = () => {
    axios
      .get(METINLER_API_URL)
      .then((response) => {
        const data = response.data.results || response.data;
        const formattedMetinler = Array.isArray(data)
          ? data.map((item) => ({
              id: item.id,
              title: item.title || "Naməlum Metin",
            }))
          : [];
        setMetinlerOptions(formattedMetinler);
      })
      .catch((error) => {
        console.error("Metinlər alınamadı:", error);
        toast.error("Metinlər yüklənə bilmədi!");
        setMetinlerOptions([]);
      });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSend = {
      session_number: parseInt(formData.session_number) || 0,
      date: formData.date,
      hour: formData.hour,
      metinler: parseInt(formData.metinler) || null,
    };
    setLoading(true);

    const request = editingId
      ? axios.put(`${API_URL}${editingId}/`, dataToSend)
      : axios.post(API_URL, dataToSend);

    request
      .then(() => {
        fetchData();
        closeModal();
        toast.success(
          editingId ? "Sessiya yeniləndi!" : "Yeni sessiya əlavə edildi!"
        );
      })
      .catch((error) => {
        console.error(
          `${editingId ? "Yeniləmə" : "Əlavə etmə"} uğursuz:`,
          error.response?.data
        );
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
      session_number: item.session_number.toString() || "",
      date: item.date || "",
      hour: item.hour || "",
      metinler: item.metinler ? item.metinler.toString() : "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Bu sessiyanı silmək istədiyinizə əminsiniz?")) {
      setLoading(true);
      axios
        .delete(`${API_URL}${id}/`)
        .then(() => {
          fetchData();
          toast.success("Sessiya silindi!");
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
        session_number: "",
        date: "",
        hour: "",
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
      session_number: "",
      date: "",
      hour: "",
      metinler: "",
    });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  const getMetinTitle = (metinlerId) => {
    const metin = metinlerOptions.find((m) => m.id === metinlerId);
    return metin ? metin.title : "-";
  };

  const filteredData = data.filter(
    (item) =>
      item.session_number.toString().includes(searchTerm) ||
      (item.date || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.hour || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      getMetinTitle(item.metinler)
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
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
        <h1 className="text-center mb-4"> sessiyalar</h1>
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
                Yeni Sessiya Əlavə Et
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Sessiyalar Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "100px" }}>Sessiya Nömrəsi</th>
                        <th style={{ minWidth: "150px" }}>Tarix</th>
                        <th style={{ minWidth: "100px" }}>Saat</th>
                        <th style={{ minWidth: "150px" }}>Təlim</th>
                        <th style={{ minWidth: "150px" }}>Yaradılma Tarixi</th>
                        <th style={{ minWidth: "100px" }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td>{truncateText(item.id.toString(), 20)}</td>
                          <td className="text-truncate">
                            {truncateText(item.session_number.toString(), 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.date, 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.hour, 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(getMetinTitle(item.metinler), 20)}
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
                {editingId ? "Sessiya Redaktə Et" : "Yeni Sessiya Əlavə Et"}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Sessiya Nömrəsi
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    name="session_number"
                    value={formData.session_number}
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
                    Tarix
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    name="date"
                    value={formData.date}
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
                    Saat
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    name="hour"
                    value={formData.hour}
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
                    {metinlerOptions.map((metin) => (
                      <option key={metin.id} value={metin.id}>
                        {metin.title}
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

export default Sessiyalar;
*/