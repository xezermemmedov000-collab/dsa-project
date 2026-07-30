import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { CSVLink } from "react-csv";
import "react-toastify/dist/ReactToastify.css";

const MailList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSource, setFilterSource] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const ELAQE_API_URL = `${API_BASE_URL}/elaqe/`;
  const QEYDİYYAT_API_URL = `${API_BASE_URL}/qeydiyyat/`;
  const MURACIET_API_URL = `${API_BASE_URL}/muraciet/`;
  const EMAILS_SUBSCRIPTION_API_URL = `${API_BASE_URL}/emailsubscription/`;

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [
        elaqeResponse,
        qeydiyyatResponse,
        muracietResponse,
        emailSubscriptionResponse,
      ] = await Promise.all([
        axios.get(ELAQE_API_URL),
        axios.get(QEYDİYYAT_API_URL),
        axios.get(MURACIET_API_URL),
        axios.get(EMAILS_SUBSCRIPTION_API_URL),
      ]);

      const elaqeEmails = (elaqeResponse.data.results || elaqeResponse.data).map((item) => ({
        email: item.email,
        source: "Əlaqə",
        name: item.name || "-",
        surname: item.surname || "-",
        created_at: item.created_at,
      }));

      const qeydiyyatEmails = (qeydiyyatResponse.data.results || qeydiyyatResponse.data).map((item) => ({
        email: item.email,
        source: "Qeydiyyat",
        name: item.full_name || "-",
        surname: "-",
        created_at: item.created_at,
      }));

      const muracietEmails = (muracietResponse.data.results || muracietResponse.data).map((item) => ({
        email: item.email,
        source: "Müraciət",
        name: item.name || "-",
        surname: item.surname || "-",
        created_at: item.created_at,
      }));

      const emailSubscriptionEmails = (emailSubscriptionResponse.data.results || emailSubscriptionResponse.data).map(
        (item) => ({
          email: item.email,
          source: "Proqram Abunəliyi",
          name: "-",
          surname: "-",
          created_at: item.created_at,
        })
      );

      const allEmails = [
        ...elaqeEmails,
        ...qeydiyyatEmails,
        ...muracietEmails,
        ...emailSubscriptionEmails,
      ];
      const uniqueEmails = Array.from(
        new Map(allEmails.map((item) => [item.email, item])).values()
      );

      setData(uniqueEmails);
      setLoading(false);
    } catch (error) {
      console.error("Maillər yüklənə bilmədi:", error);
      toast.error("Maillər yüklənə bilmədi!");
      setLoading(false);
    }
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text || "-";
    return text.substring(0, maxLength) + "...";
  };

  const filteredData = data.filter((item) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      (item.email || "").toLowerCase().includes(searchLower) ||
      (item.name || "").toLowerCase().includes(searchLower) ||
      (item.surname || "").toLowerCase().includes(searchLower) ||
      (item.source || "").toLowerCase().includes(searchLower);

    const matchesSource = filterSource ? item.source === filterSource : true;

    return matchesSearch && matchesSource;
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

  const csvData = filteredData.map((item) => ({
    Email: item.email,
    Mənbə: item.source,
    Ad: item.name,
    Soyad: item.surname,
    "Yaradılma Tarixi": new Date(item.created_at).toLocaleDateString("az-AZ"),
  }));

  const csvHeaders = [
    { label: "Email", key: "Email" },
    { label: "Mənbə", key: "Mənbə" },
    { label: "Ad", key: "Ad" },
    { label: "Soyad", key: "Soyad" },
    { label: "Yaradılma Tarixi", key: "Yaradılma Tarixi" },
  ];

  return (
    <div className="content">
      <div className="container-fluid">
        <h1 className="text-center mb-4">Mail Siyahısı</h1>
        {loading && (
          <div className="text-center">
            <p>Yüklənir...</p>
          </div>
        )}
        {!loading && (
          <>
            <div className="mb-3 d-flex justify-content-between align-items-center">
              <div className="d-flex gap-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Axtar..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{ maxWidth: "300px" }}
                />
                <select
                  className="form-control"
                  value={filterSource}
                  onChange={(e) => {
                    setFilterSource(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{ maxWidth: "200px" }}
                >
                  <option value="">Bütün Mənbələr</option>
                  <option value="Əlaqə">Əlaqə</option>
                  <option value="Qeydiyyat">Qeydiyyat</option>
                  <option value="Müraciət">Müraciət</option>
                  <option value="Proqram Abunəliyi">Proqram Abunəliyi</option>
                </select>
              </div>
              <CSVLink
                data={csvData}
                headers={csvHeaders}
                filename={"mail-list.csv"}
                className="btn btn-success"
              >
                Excel-ə Export Et
              </CSVLink>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Mail Siyahısı</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "200px" }}>Email</th>
                        <th style={{ minWidth: "150px" }}>Mənbə</th>
                        <th style={{ minWidth: "150px" }}>Ad</th>
                        <th style={{ minWidth: "150px" }}>Soyad</th>
                        <th style={{ minWidth: "200px" }}>Yaradılma Tarixi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item, index) => (
                        <tr key={`${item.email}-${index}`}>
                          <td>{indexOfFirstItem + index + 1}</td>
                          <td className="text-truncate">
                            {truncateText(item.email, 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.source, 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.name, 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(item.surname, 20)}
                          </td>
                          <td className="text-truncate">
                            {truncateText(
                              new Date(item.created_at).toLocaleDateString("az-AZ"),
                              20
                            )}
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

export default MailList;
