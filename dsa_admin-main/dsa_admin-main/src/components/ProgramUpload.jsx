import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import Modal from "react-modal";
import "react-toastify/dist/ReactToastify.css";

Modal.setAppElement("#root");

const ProgramUpload = () => {
  const [data, setData] = useState([]);
  const [formData, setFormData] = useState({ slug: "", title: "", pdf: null });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL;
  
  const API_URL = `${API_BASE_URL}/program/`;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(API_URL);
      setData(response.data.results || response.data);
    } catch (error) {
      console.error("Programlar alınarkən xəta:", error);
      toast.error("Programlar yüklənə bilmədi!");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    if (!formData.slug.trim()) {
      toast.error("Slug tələb olunur!");
      return false;
    }
    if (!formData.title.trim()) {
      toast.error("Başlıq tələb olunur!");
      return false;
    }
    if (!formData.pdf.trim()) {
      toast.error("PDF linki tələb olunur!");
      return false;
    }
    if (!/^https?:\/\/.+\.pdf$/.test(formData.pdf)) {
      toast.error("PDF linki düzgün deyil!");
      return false;
    }
    return true;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, pdf: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.slug.trim()) {
      toast.error("Slug tələb olunur!");
      return;
    }
    if (!formData.title.trim()) {
      toast.error("Başlıq tələb olunur!");
      return;
    }
    if (!formData.pdf) {
      toast.error("PDF faylı tələb olunur!");
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.append("slug", formData.slug);
      form.append("title", formData.title);
      form.append("pdf", formData.pdf);

      const request = editingId
        ? axios.put(`${API_URL}${editingId}/`, form, {
            headers: { "Content-Type": "multipart/form-data" },
          })
        : axios.post(API_URL, form, {
            headers: { "Content-Type": "multipart/form-data" },
          });

      await request;
      await fetchData();
      closeModal();
      toast.success(editingId ? "Program yeniləndi!" : "Program əlavə edildi!");
    } catch (error) {
      console.error(
        `${editingId ? "Yeniləmə" : "Əlavə etmə"} uğursuz:`,
        error.response?.data
      );
      toast.error("Xəta baş verdi!");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      slug: item.slug || "",
      title: item.title || "",
      pdf: item.pdf || "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bu proqramı silmək istədiyinizə əminsiniz?")) {
      setLoading(true);
      try {
        await axios.delete(`${API_URL}${id}/`);
        await fetchData();
        toast.success("Program silindi!");
        const totalPages = Math.ceil((data.length - 1) / itemsPerPage);
        if (currentPage > totalPages && totalPages > 0) {
          setCurrentPage(totalPages);
        }
      } catch (error) {
        console.error("Silmə uğursuz:", error);
        toast.error("Program silinə bilmədi!");
      } finally {
        setLoading(false);
      }
    }
  };

  const openModal = (isEdit = false, item = null) => {
    if (isEdit && item) {
      handleEdit(item);
    } else {
      setFormData({ slug: "", title: "", pdf: "" });
      setEditingId(null);
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ slug: "", title: "", pdf: "" });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  const filteredData = data
    .filter(
      (item) =>
        (item.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.slug || "").toLowerCase().includes(searchTerm.toLowerCase())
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

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="content">
      <div className="container-fluid">
        <h1 className="text-center mb-4">Program Yüklə</h1>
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
                placeholder="Slug və ya başlıq ilə axtar..."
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
                Yeni Program Əlavə Et
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Program Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "150px" }}>Slug</th>
                        <th style={{ minWidth: "200px" }}>Başlıq</th>
                        <th style={{ minWidth: "200px" }}>PDF</th>
                        <th style={{ minWidth: "120px" }}>Preview</th>
                        <th style={{ minWidth: "200px" }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td>{truncateText(item.id?.toString(), 20)}</td>
                          <td className="text-truncate">
                            {truncateText(item.slug, 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.title, 20)}
                          </td>
                          <td className="text-truncate">
                            <a
                              href={item.pdf}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {truncateText(item.pdf, 20)}
                            </a>
                          </td>
                          <td>
                            {item.pdf ? (
                              <a
                                href={item.pdf}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-info btn-sm"
                              >
                                Preview
                              </a>
                            ) : (
                              "-"
                            )}
                          </td>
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
                {editingId ? "Programı Redaktə Et" : "Yeni Program Əlavə Et"}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    Slug
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="slug"
                    value={formData.slug}
                    onChange={handleInputChange}
                    required
                    placeholder="Slug daxil edin"
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-3">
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
                    placeholder="Başlıq daxil edin"
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                </div>
                <div className="mb-3">
                  <label
                    className="form-label fw-bold"
                    style={{ color: "#444" }}
                  >
                    PDF Faylı
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    name="pdf"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    required
                    style={{ borderRadius: "8px", padding: "10px" }}
                  />
                  {formData.pdf && (
                    <div className="mt-2">
                      <p>Seçilən fayl: {formData.pdf.name}</p>
                    </div>
                  )}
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

export default ProgramUpload;
