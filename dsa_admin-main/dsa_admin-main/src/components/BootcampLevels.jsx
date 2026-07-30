import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Modal from 'react-modal';

Modal.setAppElement("#root");

const BootcampLevels = () => {
  const [levels, setLevels] = useState([]);
  const [bootcamps, setBootcamps] = useState([]);
  const [formData, setFormData] = useState({ bootcampId: '', name: '', order: '', isActive: true });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [initialFormData, setInitialFormData] = useState(null);
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchBootcamps();
    fetchLevels();
  }, []);

  const fetchBootcamps = () => {
    axios.get(`${API_URL}/bootcamps/`)
      .then(response => {
        const data = response.data.results || response.data;
        setBootcamps(data);
        if (data.length > 0 && !formData.bootcampId) {
          setFormData(prev => ({ ...prev, bootcampId: data[0].id.toString() }));
        } else if (data.length === 0) {
          toast.warn('Heç bir bootcamp tapılmadı. Zəhmət olmasa əvvəlcə bir bootcamp əlavə edin.');
        }
      })
      .catch(error => {
        console.error('Bootcamp data could not be fetched:', error);
        toast.error('Bootcamplar yüklənmədi!');
      });
  };

  const fetchLevels = () => {
    setLoading(true);
    axios.get(`${API_URL}/bootcamptipi/`)
      .then(response => {
        setLevels(response.data.results || response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Bootcamp levels could not be fetched:', error);
        toast.error('Səviyyələr yüklənmədi!');
        setLoading(false);
      });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.bootcampId) {
      toast.error('Zəhmət olmasa bir bootcamp seçin!');
      return;
    }
    const selectedBootcamp = bootcamps.find(b => b.id === parseInt(formData.bootcampId));
    if (!selectedBootcamp) {
      toast.error('Seçilmiş bootcamp mövcud deyil. Zəhmət olmasa başqa bir bootcamp seçin.');
      return;
    }
    const dataToSend = {
      bootcamp: parseInt(formData.bootcampId),
      name: formData.name,
      order: parseInt(formData.order) || 0,
      is_active: formData.isActive,
    };
    setLoading(true);
    if (editingId) {
      axios.put(`${API_URL}/bootcamptipi/${editingId}/`, dataToSend)
        .then(response => {
          fetchLevels();
          setEditingId(null);
          toast.success('Səviyyə uğurla yeniləndi!');
          closeModal();
        })
        .catch(error => {
          console.error('Update failed:', error.response?.data);
          toast.error('Yeniləmə uğursuz oldu: ' + JSON.stringify(error.response?.data));
          setLoading(false);
        });
    } else {
      axios.post(`${API_URL}/bootcamptipi/`, dataToSend)
        .then(response => {
          fetchLevels();
          toast.success('Yeni səviyyə əlavə edildi!');
          closeModal();
        })
        .catch(error => {
          toast.error('Əlavə etmə uğursuz oldu: ' + JSON.stringify(error.response?.data));
          setLoading(false);
        });
    }
  };

  const handleEdit = (item) => {
    const newFormData = {
      bootcampId: item.bootcamp.toString(),
      name: item.name,
      order: item.order,
      isActive: item.is_active,
    };
    setEditingId(item.id);
    setFormData(newFormData);
    setInitialFormData({ ...newFormData });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Bu səviyyəni silmək istədiyinizə əminsiniz?')) {
      setLoading(true);
      axios.delete(`${API_URL}/bootcamptipi/${id}/`)
        .then(() => {
          fetchLevels();
          toast.success('Səviyyə silindi!');
        })
        .catch(error => {
          console.error('Deletion failed:', error);
          toast.error('Silmə uğursuz oldu!');
          setLoading(false);
        });
    }
  };

  const openModal = (item = null) => {
    const newFormData = item
      ? {
          bootcampId: item.bootcamp.toString(),
          name: item.name,
          order: item.order,
          isActive: item.is_active,
        }
      : { bootcampId: bootcamps[0]?.id.toString() || '', name: '', order: '', isActive: true };
    setFormData(newFormData);
    setInitialFormData({ ...newFormData });
    setEditingId(item ? item.id : null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (initialFormData && JSON.stringify(formData) !== JSON.stringify(initialFormData)) {
      if (!window.confirm('Dəyişiklikləri ləğv etmək istədiyinizə əminsiniz?')) {
        return;
      }
    }
    setIsModalOpen(false);
    setEditingId(null);
    setInitialFormData(null);
    setFormData({ bootcampId: bootcamps[0]?.id.toString() || '', name: '', order: '', isActive: true });
  };

  return (
    <div className="content">
      <div className="container-fluid">
        <h1 className="text-center mb-4">Bootcamp səviyyələri</h1>

        <div className="text-end mb-3">
          <button className="btn btn-primary" onClick={() => openModal()}>
            Yeni Səviyyə Əlavə Et
          </button>
        </div>

        <div className="card shadow-sm">
          <div className="card-header">
            <h3>Bootcamp Səviyyə Siyahısı</h3>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="text-center">
                <p>Yüklənir...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table
                  className="table table-striped table-hover w-100"
                  style={{ tableLayout: "fixed" }}
                >
                  <thead>
                    <tr>
                      <th style={{ width: "10%" }}>ID</th>
                      <th style={{ width: "30%" }}>Ad</th>
                      <th style={{ width: "15%" }}>Sıra</th>
                      <th style={{ width: "15%" }}>Aktiv</th>
                      <th style={{ width: "30%" }}>Əməliyyatlar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {levels.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center">
                          Səviyyə tapılmadı.
                        </td>
                      </tr>
                    ) : (
                      levels.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.name}</td>
                          <td>{item.order}</td>
                          <td>{item.is_active ? "Beli" : "Xeyir"}</td>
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
                      ))
                    )}
                  </tbody>
                </table>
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
              width: "500px",
              padding: "20px",
              borderRadius: "8px",
            },
          }}
        >
          <h2 className="mb-4">
            {editingId ? "Səviyyəni Redaktə Et" : "Yeni Səviyyə Əlavə Et"}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="form-label fw-bold">Bootcamp</label>
              <select
                className="form-control"
                name="bootcampId"
                value={formData.bootcampId}
                onChange={handleInputChange}
                required
                style={{
                  appearance: "none",
                  background: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%23333' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14L2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E\") no-repeat right 0.75rem center",
                  backgroundColor: "#fff",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  padding: "0.375rem 1.75rem 0.375rem 0.75rem",
                  fontSize: "1rem",
                  cursor: "pointer",
                  boxShadow: "inset 0 1px 2px rgba(0,0,0,0.075)",
                }}
              >
                <option value="" disabled>Seçin...</option>
                {bootcamps.map(bootcamp => (
                  <option key={bootcamp.id} value={bootcamp.id}>
                    {bootcamp.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label className="form-label fw-bold">Ad</label>
              <input
                type="text"
                className="form-control"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="mb-4">
              <label className="form-label fw-bold">Sıra</label>
              <input
                type="number"
                className="form-control"
                name="order"
                value={formData.order}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="mb-4">
              <label className="form-label fw-bold">Aktiv?</label>
              <div className="form-check ms-2">
                <input
                  type="checkbox"
                  className="form-check-input"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                />
                <label className="form-check-label ms-2">Aktivdir</label>
              </div>
            </div>
            <div className="d-flex justify-content-end gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ minWidth: "100px" }}
              >
                {editingId ? "Yadda Saxla" : "Əlavə Et"}
              </button>
              <button
                type="button"
                className="btn btn-secondary mx-2"
                style={{ minWidth: "100px" }}
                onClick={closeModal}
              >
                Bağla
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
};

export default BootcampLevels;