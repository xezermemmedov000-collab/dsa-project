import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Modal from "react-modal";

Modal.setAppElement("#root");

const Bootcamps = () => {
  const [bootcamps, setBootcamps] = useState([]);
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    order: 0,
    isActive: true,
  });
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [initialFormData, setInitialFormData] = useState(null);
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchBootcamps();
  }, []);

  const fetchBootcamps = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/bootcamps/`);
      const data = await response.json();
      
      // Handle both old format (direct array) and new format (paginated with results)
      let bootcampsData = [];
      if (Array.isArray(data)) {
        bootcampsData = data;
      } else if (data && Array.isArray(data.results)) {
        bootcampsData = data.results;
      } else {
        console.error("Invalid data format:", data);
        setBootcamps([]);
        setLoading(false);
        return;
      }
      
      const normalizedData = bootcampsData.map((item) => ({
        ...item,
        isActive: item.is_active,
      }));
      setBootcamps(normalizedData);
    } catch (error) {
      console.error("Failed to fetch bootcamps:", error);
      toast.error("Bootcamps yüklənmədi!");
      setBootcamps([]);
    }
    setLoading(false);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : name === "order" ? (value === "" ? 0 : parseInt(value)) : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const method = formData.id ? "PUT" : "POST";
      const url = formData.id
        ? `${API_URL}/bootcamps/${formData.id}/`
        : `${API_URL}/bootcamps/`;

      const requestBody = {
        name: formData.name,
        order: parseInt(formData.order),
        is_active: formData.isActive,
      };

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! Status: ${response.status}, Details: ${errorText}`);
      }

      const data = await response.json();

      if (formData.id) {
        const updatedBootcamp = {
          ...data,
          isActive: data.is_active,
        };
        setBootcamps(
          bootcamps.map((bootcamp) =>
            bootcamp.id === formData.id ? updatedBootcamp : bootcamp
          )
        );
        toast.success("Bootcamp uğurla redaktə edildi!");
      } else {
        const newBootcamp = {
          ...data,
          isActive: data.is_active,
        };
        setBootcamps([...bootcamps, newBootcamp]);
        toast.success("Bootcamp uğurla əlavə edildi!");
      }
      closeModal();
    } catch (error) {
      console.error("Error saving bootcamp:", error);
      toast.error("Xəta baş verdi! Yenidən cəhd edin.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bu bootcamp'i silmək istədiyinizə əminsiniz?")) {
      try {
        await fetch(`${API_URL}/bootcamps/${id}/`, {
          method: "DELETE",
        });
        setBootcamps(bootcamps.filter((bootcamp) => bootcamp.id !== id));
        toast.success("Bootcamp uğurla silindi!");
      } catch (error) {
        console.error("Failed to delete bootcamp:", error);
        toast.error("Bootcamp silinə bilmədi!");
      }
    }
  };

  const openModal = (bootcamp = null) => {
    const newFormData = {
      id: bootcamp ? bootcamp.id : null,
      name: bootcamp ? bootcamp.name : "",
      order: bootcamp ? bootcamp.order : 0,
      isActive: bootcamp ? bootcamp.isActive : true,
    };
    setFormData(newFormData);
    setInitialFormData({ ...newFormData });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (initialFormData && JSON.stringify(formData) !== JSON.stringify(initialFormData)) {
      if (!window.confirm("Dəyişiklikləri ləğv etmək istədiyinizə əminsiniz?")) {
        return;
      }
    }
    setIsModalOpen(false);
    setInitialFormData(null);
  };

  const handleEdit = (bootcamp) => {
  openModal(bootcamp);
};

  return (
    <div className="content">
      <div className="container-fluid">
        <h1 className="text-center mb-4">Bootcamps</h1>

        <div className="text-end mb-3">
          <button className="btn btn-primary" onClick={() => openModal()}>
            Yeni Bootcamp Əlavə Et
          </button>
        </div>

        <div className="card shadow-sm">
          <div className="card-header">
            <h3>Bootcamp Siyahısı</h3>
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
                    {bootcamps.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center">
                          Bootcamp tapılmadı.
                        </td>
                      </tr>
                    ) : (
                      bootcamps.map((bootcamp) => (
                        <tr key={bootcamp.id}>
                          <td>{bootcamp.id}</td>
                          <td>{bootcamp.name}</td>
                          <td>{bootcamp.order}</td>
                          <td>{bootcamp.isActive ? "Beli" : "Xeyir"}</td>
                          <td>
                            <button
                              className="btn btn-warning btn-sm"
                              onClick={() => handleEdit(bootcamp)}
                              title="Redaktə Et"
                            >
                              <i className="fa-solid fa-pen-to-square"></i>
                            </button>  
                            <button
                              className="btn btn-danger btn-sm ml-2"
                              onClick={() => handleDelete(bootcamp.id)}
                              title="Sil"
                            >
                              <i className="fa-solid fa-trash"></i>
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
            {formData.id ? "Bootcamp Redaktə Et" : "Yeni Bootcamp Əlavə Et"}
          </h2>
          <form onSubmit={handleSubmit}>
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
                {formData.id ? "Yadda Saxla" : "Əlavə Et"}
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

export default Bootcamps;
