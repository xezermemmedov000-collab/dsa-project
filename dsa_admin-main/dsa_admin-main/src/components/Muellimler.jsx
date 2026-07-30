import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "react-modal";

Modal.setAppElement("#root");

const Muellimler = () => {
  const [data, setData] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    info: "",
    work_position: "",
    work_location: "",
    image: null,
    currentImage: "", // To store the existing image URL during editing
    removeImage: false, // To track if the user wants to remove the image
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const API_URL = `${API_BASE_URL}/muellimler/`;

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
        console.error("Müəllimlər verisi alınamadı:", error);
        toast.error("Verilər yüklənə bilmədi!");
        setLoading(false);
      });
  };

  const handleInputChange = (e) => {
    const { name, value, type, files, checked } = e.target;
    if (type === "checkbox") {
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({
        ...formData,
        [name]: type === "file" ? files[0] : value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToSend = new FormData();
    dataToSend.append("name", formData.name);
    dataToSend.append("info", formData.info);
    dataToSend.append("work_position", formData.work_position);
    dataToSend.append("work_location", formData.work_location);
  
    if (formData.image) {
      dataToSend.append("image", formData.image);
    } else if (formData.removeImage) {
      dataToSend.append("image", "");
    }
  
    setLoading(true);
    try {
      const request = editingId
        ? axios.put(`${API_URL}${editingId}/`, dataToSend, {
            headers: { "Content-Type": "multipart/form-data" },
          })
        : axios.post(API_URL, dataToSend, {
            headers: { "Content-Type": "multipart/form-data" },
          });
  
      const response = await request;
  
      if (formData.image && response.data.signedUrl) {
        await axios.put(response.data.signedUrl, formData.image, {
          headers: {
            "Content-Type": formData.image.type,
          },
        });
      }
  
      fetchData();
      closeModal();
      toast.success(editingId ? "Müəllim yeniləndi!" : "Yeni müəllim əlavə edildi!");
    } catch (error) {
      console.error("Hata:", error.response?.data || error.message);
      toast.error("İşlem başarısız: " + JSON.stringify(error.response?.data || error.message));
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      name: item.name || "",
      info: item.info || "",
      work_position: item.work_position || "",
      work_location: item.work_location || "",
      image: null,
      currentImage: item.image || "",
      removeImage: false,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Bu müəllimi silmək istədiyinizə əminsiniz?")) {
      setLoading(true);
      axios
        .delete(`${API_URL}${id}/`)
        .then(() => {
          fetchData();
          toast.success("Müəllim silindi!");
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
        info: "",
        work_position: "",
        work_location: "",
        image: null,
        currentImage: "",
        removeImage: false,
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
      info: "",
      work_position: "",
      work_location: "",
      image: null,
      currentImage: "",
      removeImage: false,
    });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  const filteredData = data.filter((item) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (item.name || "").toLowerCase().includes(searchLower) ||
      (item.info || "").toLowerCase().includes(searchLower) ||
      (item.work_position || "").toLowerCase().includes(searchLower) ||
      (item.work_location || "").toLowerCase().includes(searchLower)
    );
  });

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
        <h1 className="text-center mb-4">Müəllimlər</h1>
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
                Yeni Müəllim Əlavə Et
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Müəllimlər Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "150px" }}>Ad</th>
                        <th style={{ minWidth: "300px" }}>Məlumat</th>
                        <th style={{ minWidth: "150px" }}>İş Vəzifəsi</th>
                        <th style={{ minWidth: "200px" }}>İş Yeri</th>
                        <th style={{ minWidth: "150px" }}>Şəkil</th>
                        <th style={{ minWidth: "200px" }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td>{truncateText(item.id.toString(), 20)}</td>
                          <td className="text-truncate">{truncateText(item.name, 20)}</td>
                          <td className="text-truncate">{truncateText(item.info, 30)}</td>
                          <td className="text-truncate">{truncateText(item.work_position, 20)}</td>
                          <td className="text-truncate">{truncateText(item.work_location, 20)}</td>
                          <td>
                            {item.image ? (
                              <img
                                src={item.image}
                                alt="Şəkil"
                                style={{ width: "50px", height: "50px" }}
                              />
                            ) : (
                              "Şəkil yoxdur"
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
                {editingId ? "Müəllimi Redaktə Et" : "Yeni Müəllim Əlavə Et"}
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
                    Məlumat
                  </label>
                  <textarea
                    className="form-control"
                    name="info"
                    value={formData.info}
                    onChange={handleInputChange}
                    rows="5"
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    İş Vəzifəsi
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="work_position"
                    value={formData.work_position}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    İş Yeri
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="work_location"
                    value={formData.work_location}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-bold" style={{ color: "#444" }}>
                    Şəkil
                  </label>
                  {editingId && formData.currentImage && !formData.image && !formData.removeImage && (
                    <div className="mb-3">
                      <p>Mövcud Şəkil:</p>
                      <img
                        src={formData.currentImage}
                        alt="Mövcud Şəkil"
                        style={{ width: "100px", height: "100px", objectFit: "cover" }}
                      />
                    </div>
                  )}
                  {formData.image && (
                    <div className="mb-3">
                      <p>Yeni Seçilmiş Şəkil:</p>
                      <img
                        src={URL.createObjectURL(formData.image)}
                        alt="Yeni Şəkil"
                        style={{ width: "100px", height: "100px", objectFit: "cover" }}
                      />
                    </div>
                  )}
                  <input
                    type="file"
                    className="form-control"
                    name="image"
                    onChange={handleInputChange}
                    style={{ borderRadius: "8px", padding: "10px" }}
                    disabled={formData.removeImage}
                  />
                  {editingId && formData.currentImage && !formData.image && !formData.removeImage && (
                    <small className="form-text text-muted">
                      Yeni şəkil seçilməsə, mövcud şəkil saxlanacaq.
                    </small>
                  )}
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

export default Muellimler;