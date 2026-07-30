import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Modal from 'react-modal';

Modal.setAppElement("#root");

const Telimciler = () => {
  const [data, setData] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    info: '',
    work_location: '',
    image: null,
    telim_ids: [],
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [allTelims, setAllTelims] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  if (!API_BASE_URL) {
    console.error('VITE_API_URL ətraf mühit dəyişəni təyin edilməyib! .env faylını yoxlayın.');
    toast.error('API URL təyin edilməyib! .env faylını yoxlayın.');
  }

  const API_URL = `${API_BASE_URL}/telimciler/`;
  const TELIM_API_URL = `${API_BASE_URL}/telimler/`;

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [trainersResponse, telimsResponse] = await Promise.all([
        axios.get(API_URL, { params: { _t: Date.now() } }),
        axios.get(TELIM_API_URL, { params: { _t: Date.now() } }),
      ]);

      setAllTelims(telimsResponse.data);

      const trainerMap = new Map();
      trainersResponse.data.forEach((trainer) => {
        const trainerName = trainer.name;
        if (!trainerMap.has(trainerName)) {
          trainerMap.set(trainerName, {
            ...trainer,
            telim_ids: trainer.telimler || [],
          });
        }
      });

      setData(Array.from(trainerMap.values()));
    } catch (error) {
      console.error('Verilər alınamadı:', error);
      toast.error('Verilər yüklənmədi!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, [API_URL, TELIM_API_URL]);

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'file' ? files[0] : value,
    });
  };

  const handleTelimDoubleClick = (telimId) => {
    setFormData((prev) => {
      const telimIds = [...prev.telim_ids];
      const index = telimIds.indexOf(telimId);
      if (index === -1) {
        telimIds.push(telimId);
      } else {
        telimIds.splice(index, 1);
      }
      return { ...prev, telim_ids: telimIds };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToSend = new FormData();
    dataToSend.append('name', formData.name);
    dataToSend.append('info', formData.info);
    dataToSend.append('work_location', formData.work_location);
    if (formData.image) {
      dataToSend.append('image', formData.image);
    }

    formData.telim_ids.forEach((telimId) => {
      dataToSend.append('telimler', telimId);
    });

    console.log('Göndərilən veri:', {
      name: formData.name,
      info: formData.info,
      work_location: formData.work_location,
      image: formData.image?.name,
      telimler: formData.telim_ids,
    });

    setLoading(true);
    try {
      let response;
      if (editingId) {
        response = await axios.put(`${API_URL}${editingId}/`, dataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Təlimçi yeniləndi!');
      } else {
        response = await axios.post(API_URL, dataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Yeni Təlimçi əlavə edildi!');
      }

      await fetchInitialData();
      closeModal();
    } catch (error) {
      console.error('Hata:', error.response?.data || error.message);
      toast.error(`Əməliyyat uğursuz oldu: ${JSON.stringify(error.response?.data)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      info: item.info,
      work_location: item.work_location,
      image: null,
      telim_ids: item.telim_ids,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bu təlimçini silmək istədiyinizə əminsiniz?')) {
      setLoading(true);
      try {
        const response = await axios.delete(`${API_URL}${id}/`);
        if (response.status === 204) {
          setData((prevData) => prevData.filter((item) => item.id !== id));
          toast.success('Təlimçi silindi!');
          const totalPages = Math.ceil((data.length - 1) / itemsPerPage);
          if (currentPage > totalPages) {
            setCurrentPage(totalPages || 1);
          }
        } else {
          throw new Error('Beklenmeyen yanıt kodu');
        }
      } catch (error) {
        console.error('Silme uğursuz oldu:', error.response?.data || error.message);
        toast.error(`Silme uğursuz oldu: ${error.response?.data?.detail || error.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const openModal = (isEdit = false, item = null) => {
    if (isEdit && item) {
      handleEdit(item);
    } else {
      setFormData({
        name: '',
        info: '',
        work_location: '',
        image: null,
        telim_ids: [],
      });
      setEditingId(null);
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      name: '',
      info: '',
      work_location: '',
      image: null,
      telim_ids: [],
    });
  };

  const truncateText = (text, maxLength = 25) => {
    if (!text || text.length <= maxLength) return text || '-';
    return text.substring(0, maxLength) + '...';
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(data.length / itemsPerPage);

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
        <h1 className="text-center mb-4">Təlimçilər</h1>
        {loading && (
          <div className="text-center">
            <p>Yüklənir...</p>
          </div>
        )}
        {!loading && (
          <>
            <div className="text-end mb-3">
              <button className="btn btn-primary" onClick={() => openModal(false)}>
                Yeni Təlimçi Əlavə Et
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Təlimçilər Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: 'auto', whiteSpace: 'nowrap' }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: '150px' }}>Ad</th>
                        <th style={{ minWidth: '200px' }}>Haqqında</th>
                        <th style={{ minWidth: '200px' }}>İş Yeri</th>
                        <th style={{ minWidth: '100px' }}>Şəkil</th>
                        <th style={{ minWidth: '200px' }}>Təlimlər</th>
                        <th style={{ minWidth: '200px' }}>Əməliyyatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item) => (
                        <tr key={item.id}>
                          <td className="text-truncate">{truncateText(item.name)}</td>
                          <td className="text-truncate">{truncateText(item.info)}</td>
                          <td className="text-truncate">{truncateText(item.work_location)}</td>
                          <td>
                            {item.image ? (
                              <img
                                src={item.image}
                                alt="Şəkil"
                                style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                              />
                            ) : (
                              'Şəkil yoxdur'
                            )}
                          </td>
                          <td>
                            {item.telim_ids && item.telim_ids.length > 0 ? (
                              <ul>
                                {item.telim_ids.map((telimId) => {
                                  const telim = allTelims.find((t) => t.id === telimId);
                                  return telim ? <li key={telimId}>{telim.title}</li> : null;
                                })}
                              </ul>
                            ) : (
                              'Təlim yoxdur'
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
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                          <button className="page-link" onClick={handlePrevPage}>
                            Əvvəlki
                          </button>
                        </li>
                        {pageNumbers.map((number) => (
                          <li
                            key={number}
                            className={`page-item ${currentPage === number ? 'active' : ''}`}
                          >
                            <button className="page-link" onClick={() => handlePageChange(number)}>
                              {number}
                            </button>
                          </li>
                        ))}
                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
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
                  top: '50%',
                  left: '50%',
                  right: 'auto',
                  bottom: 'auto',
                  marginRight: '-50%',
                  transform: 'translate(-50%, -50%)',
                  width: '90%',
                  maxWidth: '700px',
                  maxHeight: '85vh',
                  padding: '25px',
                  borderRadius: '10px',
                  backgroundColor: '#fff',
                  boxShadow: '0 5px 20px rgba(0, 0, 0, 0.15)',
                  border: 'none',
                  overflowY: 'auto',
                },
                overlay: {
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                },
              }}
            >
              <h2
                className="mb-4 text-center"
                style={{ color: '#2c3e50', fontSize: '22px', fontWeight: 'bold' }}
              >
                {editingId ? 'Təlimçini Redaktə Et' : 'Yeni Təlimçi Əlavə Et'}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label" style={{ color: '#34495e', fontWeight: '500' }}>
                    Ad
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: '6px', padding: '10px' }}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" style={{ color: '#34495e', fontWeight: '500' }}>
                    İş Yeri
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="work_location"
                    value={formData.work_location}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: '6px', padding: '10px' }}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" style={{ color: '#34495e', fontWeight: '500' }}>
                    Haqqında
                  </label>
                  <textarea
                    className="form-control"
                    name="info"
                    value={formData.info}
                    onChange={handleInputChange}
                    required
                    rows="3"
                    style={{ borderRadius: '6px', padding: '10px', resize: 'vertical' }}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" style={{ color: '#34495e', fontWeight: '500' }}>
                    Şəkil
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    name="image"
                    onChange={handleInputChange}
                    style={{ borderRadius: '6px', padding: '8px' }}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" style={{ color: '#34495e', fontWeight: '500' }}>
                    Təlimlər
                  </label>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <h6 style={{ color: '#2980b9' }}>Mövcud Təlimlər</h6>
                      <div
                        style={{
                          maxHeight: '200px',
                          overflowY: 'auto',
                          border: '1px solid #ddd',
                          borderRadius: '6px',
                          padding: '5px',
                        }}
                      >
                        {allTelims
                          .filter((telim) => !formData.telim_ids.includes(telim.id))
                          .map((telim) => (
                            <div
                              key={telim.id}
                              onDoubleClick={() => handleTelimDoubleClick(telim.id)}
                              style={{
                                padding: '8px',
                                cursor: 'pointer',
                                backgroundColor: '#f9f9f9',
                                marginBottom: '5px',
                                borderRadius: '4px',
                              }}
                              onMouseEnter={(e) => (e.target.style.backgroundColor = '#e0f7fa')}
                              onMouseLeave={(e) => (e.target.style.backgroundColor = '#f9f9f9')}
                            >
                              {telim.title}
                            </div>
                          ))}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <h6 style={{ color: '#2980b9' }}>Seçilmiş Təlimlər</h6>
                      <div
                        style={{
                          maxHeight: '200px',
                          overflowY: 'auto',
                          border: '1px solid #ddd',
                          borderRadius: '6px',
                          padding: '5px',
                        }}
                      >
                        {formData.telim_ids.length > 0 ? (
                          formData.telim_ids.map((telimId) => {
                            const telim = allTelims.find((t) => t.id === telimId);
                            return telim ? (
                              <div
                                key={telimId}
                                onDoubleClick={() => handleTelimDoubleClick(telim.id)}
                                style={{
                                  padding: '8px',
                                  cursor: 'pointer',
                                  backgroundColor: '#e8f5e9',
                                  marginBottom: '5px',
                                  borderRadius: '4px',
                                }}
                                onMouseEnter={(e) => (e.target.style.backgroundColor = '#c8e6c9')}
                                onMouseLeave={(e) => (e.target.style.backgroundColor = '#e8f5e9')}
                              >
                                {telim.title}
                              </div>
                            ) : null;
                          })
                        ) : (
                          <p style={{ color: '#7f8c8d', padding: '8px' }}>Seçilmiş təlim yoxdur</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                    style={{ padding: '8px 20px', borderRadius: '6px' }}
                  >
                    {loading ? 'Göndərilir...' : editingId ? 'Yadda Saxla' : 'Əlavə Et'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeModal}
                    style={{ padding: '8px 20px', borderRadius: '6px' }}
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

export default Telimciler;