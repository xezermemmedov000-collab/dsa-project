import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "react-modal";

Modal.setAppElement("#root");

const Sertifikatlar = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    name_en: "",
    certificate_id: "",
    image: null,
    image_en: null,
    file: null,
    file_en: null,
    date: "",
    date_en: "",
  });

  const API_URL = `${import.meta.env.VITE_API_URL}/certificates/`;

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_URL);
      setData(res.data.results || res.data);
    } catch {
      toast.error("Sertifikatlar yüklənə bilmədi!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();

    try {
      const fd = new FormData();
      fd.append("name", formData.name);
      fd.append("name_en", formData.name_en);
      fd.append("certificate_id", formData.certificate_id);
      if (formData.image) fd.append("image", formData.image);
      if (formData.image_en) fd.append("image_en", formData.image_en);
      if (formData.file) fd.append("file", formData.file);
      if (formData.file_en) fd.append("file_en", formData.file_en);

      fd.append(
        "date",
        new Date(formData.date).toLocaleDateString("az-AZ", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      );

      fd.append(
        "date_en",
        new Date(formData.date_en).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      );

      if (editingItem) {
        await axios.put(`${API_URL}${editingItem.id}/`, fd);
        toast.success("Sertifikat yeniləndi!");
      } else {
        await axios.post(API_URL, fd);
        toast.success("Yeni sertifikat əlavə olundu!");
      }

      setFormData({
        name: "",
        name_en: "",
        certificate_id: "",
        image: null,
        image_en: null,
        file: null,
        file_en: null,
        date: "",
        date_en: "",
      });
      setEditingItem(null);
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.log(error.response?.data);
      toast.error(editingItem ? "Sertifikat yenilənmədi!" : "Sertifikat əlavə edilmədi!");
    }
  };

  const handleEdit = (item) => {
    console.log("Edit button clicked, item:", item);
    setEditingItem(item);
    
    // Safely parse dates
    const parseDate = (dateStr) => {
      if (!dateStr) return "";
      try {
        const date = new Date(dateStr);
        return isNaN(date) ? "" : date.toISOString().split('T')[0];
      } catch {
        return "";
      }
    };
    
    setFormData({
      name: item.name || "",
      name_en: item.name_en || "",
      certificate_id: item.certificate_id || "",
      image: null,
      image_en: null,
      file: null,
      file_en: null,
      date: parseDate(item.date),
      date_en: parseDate(item.date_en),
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bu sertifikatı silmək istədiyinizə əminsiniz?")) {
      try {
        await axios.delete(`${API_URL}${id}/`);
        toast.success("Sertifikat silindi!");
        fetchData();
      } catch (error) {
        console.log(error.response?.data);
        toast.error("Sertifikat silinmədi!");
      }
    }
  };

  const truncate = (t, n = 20) => (t?.length > n ? t.slice(0, n) + "..." : t);
  const formatDate = (d) => {
    const dt = new Date(d);
    return isNaN(dt) ? "-" : dt.toLocaleDateString();
  };

  const filteredData = useMemo(() => {
    return data
      .filter((i) => i.name?.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => new Date(b.date_en) - new Date(a.date_en)); // tarixə görə sort
  }, [data, searchTerm]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentItems = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const paginationNumbers = () => {
    const delta = 2;
    const pages = [];
    const range = [];

    for (
      let i = Math.max(2, currentPage - delta);
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      range.push(i);
    }

    if (currentPage - delta > 2) pages.push(1, "...");
    else pages.push(1);

    pages.push(...range);

    if (currentPage + delta < totalPages - 1) pages.push("...", totalPages);
    else if (totalPages > 1) pages.push(totalPages);

    return pages;
  };

  if (loading) return <div className="text-center py-5">Yüklənir...</div>;

  return (
    <div className="container-fluid py-3">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
        <h1 className="mb-0">Sertifikatlar</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingItem(null);
            setFormData({
              name: "",
              name_en: "",
              certificate_id: "",
              image: null,
              image_en: null,
              file: null,
              file_en: null,
              date: "",
              date_en: "",
            });
            setIsModalOpen(true);
          }}
        >
          <i className="fa-solid fa-plus me-2" /> Yeni Sertifikat
        </button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => {
          setIsModalOpen(false);
          setEditingItem(null);
        }}
        style={{
          overlay: {
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          },
          content: {
            position: "relative",
            inset: "unset",
            padding: "2rem",
            borderRadius: "0.75rem",
            maxWidth: "550px",
            width: "100%",
          },
        }}
      >
        <h5 className="mb-3">{editingItem ? "Sertifikatı Redaktə Et" : "Yeni Sertifikat"}</h5>

        <form onSubmit={handleAdd} className="d-flex flex-column gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Ad (AZ)"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />

          <input
            type="text"
            className="form-control"
            placeholder="Ad (EN)"
            required
            value={formData.name_en}
            onChange={(e) =>
              setFormData({ ...formData, name_en: e.target.value })
            }
          />

          <input
            type="text"
            className="form-control"
            placeholder="Sertifikat ID"
            required
            value={formData.certificate_id}
            onChange={(e) =>
              setFormData({ ...formData, certificate_id: e.target.value })
            }
          />

          <input
            type="file"
            accept="image/*"
            className="form-control"
            {...(!editingItem && { required: true })}
            onChange={(e) =>
              setFormData({ ...formData, image: e.target.files[0] })
            }
          />
          {editingItem && editingItem.image && (
            <small className="text-muted">Cari şəkil: {editingItem.image.split('/').pop()}</small>
          )}

          <input
            type="file"
            accept="image/*"
            className="form-control"
            {...(!editingItem && { required: true })}
            onChange={(e) =>
              setFormData({ ...formData, image_en: e.target.files[0] })
            }
          />
          {editingItem && editingItem.image_en && (
            <small className="text-muted">Cari şəkil (EN): {editingItem.image_en.split('/').pop()}</small>
          )}

          <input
            type="file"
            accept="application/pdf"
            className="form-control"
            {...(!editingItem && { required: true })}
            onChange={(e) =>
              setFormData({ ...formData, file: e.target.files[0] })
            }
          />
          {editingItem && editingItem.file && (
            <small className="text-muted">Cari PDF: {editingItem.file.split('/').pop()}</small>
          )}

          <input
            type="file"
            accept="application/pdf"
            className="form-control"
            {...(!editingItem && { required: true })}
            onChange={(e) =>
              setFormData({ ...formData, file_en: e.target.files[0] })
            }
          />
          {editingItem && editingItem.file_en && (
            <small className="text-muted">Cari PDF (EN): {editingItem.file_en.split('/').pop()}</small>
          )}

          <input
            type="date"
            className="form-control"
            required
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />

          <input
            type="date"
            className="form-control"
            required
            value={formData.date_en}
            onChange={(e) =>
              setFormData({ ...formData, date_en: e.target.value })
            }
          />

          <div className="d-flex justify-content-end gap-2 mt-2">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setIsModalOpen(false);
                setEditingItem(null);
                setFormData({
                  name: "",
                  name_en: "",
                  certificate_id: "",
                  image: null,
                  image_en: null,
                  file: null,
                  file_en: null,
                  date: "",
                  date_en: "",
                });
              }}
            >
              Bağla
            </button>
            <button className="btn btn-primary">{editingItem ? "Yenilə" : "Əlavə et"}</button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!previewImage}
        onRequestClose={() => setPreviewImage(null)}
        style={{
          overlay: {
            backgroundColor: "rgba(0,0,0,0.7)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          },
          content: {
            inset: "unset",
            background: "transparent",
            border: "none",
            padding: 0,
          },
        }}
      >
        {previewImage && (
          <div className="position-relative">
            <button
              className="btn btn-danger position-absolute -top-[20px] end-0 m-2"
              onClick={() => setPreviewImage(null)}
            >
              <i className="fa-solid fa-xmark" />
            </button>
            <img
              src={previewImage}
              alt="Preview"
              style={{ maxWidth: "100%", maxHeight: "80vh", borderRadius: 10 }}
            />
          </div>
        )}
      </Modal>

      <div className="card">
        <div className="card-header bg-white d-flex justify-content-between">
          <h3 className="card-title mb-0">Sertifikat Siyahısı</h3>
          <input
            type="text"
            placeholder="Axtar..."
            style={{ maxWidth: 250 }}
            className="form-control"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Sertifikat ID</th>
                <th>Ad</th>
                <th>Şəkil</th>
                <th>PDF</th>
                <th>Tarix</th>
                <th>Əməliyyatlar</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length ? (
                currentItems.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{truncate(item.certificate_id)}</td>
                    <td>{truncate(item.name, 25)}</td>
                    <td>
                      {item.image ? (
                        <button
                          className="btn btn-sm btn-info text-white"
                          onClick={() => setPreviewImage(item.image)}
                        >
                          Sertifikata Bax
                        </button>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>
                      {item.file ? (
                        <a href={item.file} target="_blank">
                          <i className="fa-solid fa-file-pdf text-danger fs-5" />
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>{formatDate(item.date_en)}</td>
                    <td className="d-flex gap-2">
                      <button 
                        className="btn btn-warning btn-sm"
                        onClick={() => handleEdit(item)}
                      >
                        <i className="fa-solid fa-edit" />
                      </button>
                      <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(item.id)}
                      >
                        <i className="fa-solid fa-trash" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center py-4">
                    Heç nə tapılmadı
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredData.length > 0 && (
          <div className="d-flex justify-content-between align-items-center p-3 border-top">
            <div className="text-muted small">
              {(currentPage - 1) * itemsPerPage + 1} -
              {Math.min(currentPage * itemsPerPage, filteredData.length)} /{" "}
              {filteredData.length}
            </div>
            <ul className="pagination pagination-sm mb-0">
              <li
                className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
              >
                <button
                  className="page-link"
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  Prev
                </button>
              </li>

              {paginationNumbers().map((n, i) => (
                <li
                  key={i}
                  className={`page-item ${currentPage === n ? "active" : ""} ${
                    n === "..." ? "disabled" : ""
                  }`}
                >
                  {n === "..." ? (
                    <span className="page-link">...</span>
                  ) : (
                    <button
                      className="page-link"
                      onClick={() => setCurrentPage(n)}
                    >
                      {n}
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
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  Next
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sertifikatlar;
