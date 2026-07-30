import React, { useEffect, useState, useRef } from "react";
import { Line, Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import axios from "axios";
import { toast } from "react-toastify";
import { CSVLink } from "react-csv";
import * as XLSX from "xlsx";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const ChatbotStatistics = () => {
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedConversation, setSelectedConversation] = useState(null);

  const lineChartRef = useRef(null);
  const pieChartRef = useRef(null);
  const barChartRef = useRef(null);

  const API_BASE_URL = import.meta.env.VITE_CHATBOT_API_URL;
  const CHAT_MESSAGES_URL = `${API_BASE_URL}/chatbot/api/messages/`;
  const CONVERSATIONS_URL = `${API_BASE_URL}/chatbot/api/conversations/`;

  useEffect(() => {
    fetchData();

    return () => {
      if (lineChartRef.current) lineChartRef.current.destroy();
      if (pieChartRef.current) pieChartRef.current.destroy();
      if (barChartRef.current) barChartRef.current.destroy();
    };
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const messagesResponse = await axios.get(CHAT_MESSAGES_URL);
      const messagesData = Array.isArray(messagesResponse.data.messages)
        ? messagesResponse.data.messages
        : [];
      setMessages(messagesData);

      const conversationsResponse = await axios.get(CONVERSATIONS_URL);
      const conversationsData = Array.isArray(conversationsResponse.data.conversations)
        ? conversationsResponse.data.conversations
        : [];
      setConversations(conversationsData);

      setLoading(false);
    } catch (error) {
      console.error("Chatbot statistika verisi alınamadı:", error);
      toast.error(error.response?.data?.error || "Verilər yüklənə bilmədi!");
      setMessages([]);
      setConversations([]);
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Tarix Mövcud Deyil";
    const date = new Date(dateString);
    return isNaN(date.getTime())
      ? "Tarix Mövcud Deyil"
      : date.toLocaleDateString("az");
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "Tarix Mövcud Deyil";
    const date = new Date(dateString);
    return isNaN(date.getTime())
      ? "Tarix Mövcud Deyil"
      : date.toLocaleString("az");
  };

  const splitName = (fullName) => {
    if (!fullName || typeof fullName !== "string") {
      return { firstName: "Məlumat Yoxdur", lastName: "Məlumat Yoxdur" };
    }
    const nameParts = fullName.trim().split(" ");
    const firstName = nameParts[0] || "Məlumat Yoxdur";
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "Məlumat Yoxdur";
    return { firstName, lastName };
  };

  const getMessageCount = (sessionId) => {
    return messages.filter((msg) => msg.conversation__session_id === sessionId).length;
  };

  const csvData = conversations.map((conv) => {
    const { firstName, lastName } = splitName(conv.user_info__name);
    return {
      ID: conv.session_id,
      Başlıq: conv.title || "Başlıqsız",
      Kateqoriya: conv.category__name || "Kateqoriyasız",
      "Mesaj Sayı": getMessageCount(conv.session_id),
      Tarix: formatDate(conv.started_at),
      "Ad": firstName,
      "Soyad": lastName,
      "E-posta": conv.user_info__email || "Məlumat Yoxdur",
      "Telefon": conv.user_info__phone || "Məlumat Yoxdur",
      "Feedback Reytinq": conv.feedback_rating !== null ? conv.feedback_rating : "Reytinq Verilməyib",
    };
  });

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(csvData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Söhbətlər");
    XLSX.writeFile(workbook, "chatbot_sohbetler.xlsx");
  };

  const lineChartData = {
    labels: ["B.e", "Ç.a", "Ç", "C.a", "C", "Ş", "B"],
    datasets: [
      {
        label: "Gündəlik Mesaj Sayı",
        data:
          Array.isArray(messages) && messages.length > 0
            ? messages.reduce((acc, msg) => {
                const date = new Date(msg.created_at);
                if (!isNaN(date.getTime())) {
                  const day = date.getDay();
                  acc[day] = (acc[day] || 0) + 1;
                }
                return acc;
              }, Array(7).fill(0))
            : Array(7).fill(0),
        borderColor: "rgba(75, 192, 192, 1)",
        backgroundColor: "rgba(75, 192, 192, 0.2)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const categoryCounts = Array.isArray(conversations)
    ? conversations.reduce((acc, conv) => {
        const category = conv.category__name || "Kateqoriyasız";
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {})
    : {};

  const pieChartData = {
    labels: Object.keys(categoryCounts),
    datasets: [
      {
        label: "Kateqoriyalara Görə Söhbətlər",
        data: Object.values(categoryCounts),
        backgroundColor: [
          "rgba(54, 162, 235, 0.6)",
          "rgba(255, 206, 86, 0.6)",
          "rgba(255, 99, 132, 0.6)",
          "rgba(75, 192, 192, 0.6)",
          "rgba(153, 102, 255, 0.6)",
          "rgba(255, 159, 64, 0.6)",
          "rgba(199, 199, 199, 0.6)",
        ],
        borderColor: [
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(255, 99, 132, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)",
          "rgba(199, 199, 199, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const feedbackCounts = Array.isArray(conversations)
    ? conversations.reduce((acc, conv) => {
        const rating = conv.feedback_rating !== null ? conv.feedback_rating : "Reytinq Verilməyib";
        acc[rating] = (acc[rating] || 0) + 1;
        return acc;
      }, {})
    : {};

  const feedbackPieChartData = {
    labels: Object.keys(feedbackCounts),
    datasets: [
      {
        label: "Feedback Reytinqləri",
        data: Object.values(feedbackCounts),
        backgroundColor: [
          "rgba(255, 99, 132, 0.6)",
          "rgba(54, 162, 235, 0.6)",
          "rgba(255, 206, 86, 0.6)",
          "rgba(75, 192, 192, 0.6)",
          "rgba(153, 102, 255, 0.6)",
        ],
        borderColor: [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const topConversations = Array.isArray(conversations)
    ? conversations
        .sort((a, b) => getMessageCount(b.session_id) - getMessageCount(a.session_id))
        .slice(0, 5)
    : [];

  const barChartData = {
    labels: topConversations.map((conv) => conv.title || "Başlıqsız"),
    datasets: [
      {
        label: "Mesaj Sayına Görə Söhbətlər",
        data: topConversations.map((conv) => getMessageCount(conv.session_id)),
        backgroundColor: "rgba(153, 102, 255, 0.6)",
        borderColor: "rgba(153, 102, 255, 1)",
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "",
      },
    },
  };

  const filteredConversations = conversations.filter((conv) => {
    const { firstName, lastName } = splitName(conv.user_info__name);
    return (
      (conv.title?.toLowerCase().includes(searchTerm.toLowerCase()) || "") ||
      (conv.category__name?.toLowerCase().includes(searchTerm.toLowerCase()) || "") ||
      (firstName?.toLowerCase().includes(searchTerm.toLowerCase()) || "") ||
      (lastName?.toLowerCase().includes(searchTerm.toLowerCase()) || "") ||
      (conv.user_info__email?.toLowerCase().includes(searchTerm.toLowerCase()) || "") ||
      (conv.user_info__phone?.toLowerCase().includes(searchTerm.toLowerCase()) || "")
    );
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredConversations.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredConversations.length / itemsPerPage);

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

  const Modal = ({ conversation, onClose }) => {
    const conversationMessages = messages.filter(
      (msg) => msg.conversation__session_id === conversation.session_id
    );
    const { firstName, lastName } = splitName(conversation.user_info__name);

    return (
      <div className="modal" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}>
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{conversation.title || "Başlıqsız"}</h5>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label="Close"
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "1.5rem",
                  lineHeight: "1",
                  color: "#000",
                  cursor: "pointer",
                }}
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
            <div className="modal-body" style={{ maxHeight: "60vh", overflowY: "auto" }}>
              <p><strong>Kateqoriya:</strong> {conversation.category__name || "Kateqoriyasız"}</p>
              <p><strong>Mesaj Sayı:</strong> {conversationMessages.length}</p>
              <p><strong>Tarix:</strong> {formatDateTime(conversation.started_at)}</p>
              <p><strong>Ad:</strong> {firstName}</p>
              <p><strong>Soyad:</strong> {lastName}</p>
              <p><strong>E-posta:</strong> {conversation.user_info__email || "Məlumat Yoxdur"}</p>
              <p><strong>Telefon:</strong> {conversation.user_info__phone || "Məlumat Yoxdur"}</p>
              <p><strong>Feedback Reytinq:</strong> {conversation.feedback_rating !== null ? conversation.feedback_rating : "Reytinq Verilməyib"}</p>
              <hr />
              <h6>Söhbət Tarixçəsi:</h6>
              {conversationMessages.length > 0 ? (
                <div className="chat-messages">
                  {conversationMessages.map((msg, index) => (
                    <div key={index} className="mb-3">
                      <div className="alert alert-primary" role="alert">
                        <strong>İstifadəçi:</strong> {msg.user_message}
                        <br />
                        <small>{formatDateTime(msg.created_at)}</small>
                      </div>
                      <div className="alert alert-secondary" role="alert">
                        <strong>Bot:</strong> {msg.bot_response}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>Bu söhbətə aid mesaj tapılmadı.</p>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Bağla
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="content">
      <div className="container-fluid">
        <h1 className="text-center mb-4">Chatbot Statistikaları</h1>
        {loading && (
          <div className="text-center">
            <p>Yüklənir...</p>
          </div>
        )}
        {!loading && (
          <>
            <div className="row mb-4">
              <div className="col-md-3">
                <div className="card text-center shadow-sm">
                  <div className="card-body">
                    <h5 className="card-title text-primary">Ümumi Mesajlar</h5>
                    <p className="card-text display-4">{messages.length}</p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center shadow-sm">
                  <div className="card-body">
                    <h5 className="card-title text-success">Ümumi Söhbətlər</h5>
                    <p className="card-text display-4">{conversations.length}</p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center shadow-sm">
                  <div className="card-body">
                    <h5 className="card-title text-warning">Orta Mesaj/Söhbət</h5>
                    <p className="card-text display-4">
                      {conversations.length
                        ? Math.round((messages.length / conversations.length) * 100) / 100
                        : "0"}
                    </p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center shadow-sm">
                  <div className="card-body">
                    <h5 className="card-title text-info">Feedback Faizi</h5>
                    <p className="card-text display-4">
                      {conversations.length
                        ? Math.round(
                            (conversations.filter((c) => c.feedback_rating !== null).length /
                              conversations.length) *
                              100
                          ) + "%"
                        : "0%"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-3 d-flex justify-content-between align-items-center">
              <input
                type="text"
                className="form-control"
                placeholder="Axtar (Başlıq, Kateqoriya, Ad, Soyad, E-posta, Telefon)..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ maxWidth: "300px" }}
              />
              <div>
                <CSVLink
                  data={csvData}
                  filename={"chatbot_sohbetler.csv"}
                  className="btn btn-primary me-2"
                >
                  CSV Export
                </CSVLink>
                <button onClick={exportToExcel} className="btn btn-success">
                  Excel Export
                </button>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Chatbot Söhbətləri</h3>
              </div>
              <div className="card-body">
                <div style={{ overflowX: "auto", whiteSpace: "nowrap" }}>
                  <table className="table table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: "50px" }}>ID</th>
                        <th style={{ minWidth: "150px" }}>Başlıq</th>
                        <th style={{ minWidth: "150px" }}>Kateqoriya</th>
                        <th style={{ minWidth: "100px" }}>Mesaj Sayı</th>
                        <th style={{ minWidth: "100px" }}>Ad</th>
                        <th style={{ minWidth: "100px" }}>Soyad</th>
                        <th style={{ minWidth: "150px" }}>E-posta</th>
                        <th style={{ minWidth: "120px" }}>Telefon</th>
                        <th style={{ minWidth: "100px" }}>Reytinq</th>
                        <th style={{ minWidth: "150px" }}>Tarix</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((conv) => {
                        const { firstName, lastName } = splitName(conv.user_info__name);
                        return (
                          <tr
                            key={conv.session_id}
                            onClick={() => setSelectedConversation(conv)}
                            style={{ cursor: "pointer" }}
                          >
                            <td>{conv.session_id.slice(0, 8)}...</td>
                            <td>{conv.title || "Başlıqsız"}</td>
                            <td>{conv.category__name || "Kateqoriyasız"}</td>
                            <td>{getMessageCount(conv.session_id)}</td>
                            <td>{firstName}</td>
                            <td>{lastName}</td>
                            <td>{conv.user_info__email || "Məlumat Yoxdur"}</td>
                            <td>{conv.user_info__phone || "Məlumat Yoxdur"}</td>
                            <td>{conv.feedback_rating !== null ? conv.feedback_rating : "-"}</td>
                            <td>{formatDate(conv.started_at)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {filteredConversations.length > 0 && (
                  <div className="d-flex justify-content-center mt-4">
                    <nav>
                      <ul className="pagination">
                        <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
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
                        <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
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

            {selectedConversation && (
              <Modal
                conversation={selectedConversation}
                onClose={() => setSelectedConversation(null)}
              />
            )}

            <div className="row">
              <div className="col-md-6 mb-4">
                <div className="card shadow-sm">
                  <div className="card-header">
                    <h3 className="card-title">Gündəlik Mesaj Sayı</h3>
                  </div>
                  <div className="card-body">
                    <Line
                      ref={lineChartRef}
                      data={lineChartData}
                      options={{
                        ...chartOptions,
                        plugins: {
                          ...chartOptions.plugins,
                          title: { display: true, text: "Gündəlik Mesaj Sayı" },
                        },
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="col-md-6 mb-4">
                <div className="card shadow-sm">
                  <div className="card-header">
                    <h3 className="card-title">Kateqoriyalara Görə Söhbətlər</h3>
                  </div>
                  <div className="card-body">
                    <Pie
                      ref={pieChartRef}
                      data={pieChartData}
                      options={{
                        ...chartOptions,
                        plugins: {
                          ...chartOptions.plugins,
                          title: { display: true, text: "Kateqoriyalara Görə Söhbətlər" },
                        },
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="col-md-6 mb-4">
                <div className="card shadow-sm">
                  <div className="card-header">
                    <h3 className="card-title">Feedback Reytinqləri</h3>
                  </div>
                  <div className="card-body">
                    <Pie
                      ref={pieChartRef}
                      data={feedbackPieChartData}
                      options={{
                        ...chartOptions,
                        plugins: {
                          ...chartOptions.plugins,
                          title: { display: true, text: "Feedback Reytinqləri" },
                        },
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="col-md-6 mb-4">
                <div className="card shadow-sm">
                  <div className="card-header">
                    <h3 className="card-title">Ən Aktiv Söhbətlər</h3>
                  </div>
                  <div className="card-body">
                    <Bar
                      ref={barChartRef}
                      data={barChartData}
                      options={{
                        ...chartOptions,
                        plugins: {
                          ...chartOptions.plugins,
                          title: { display: true, text: "Ən Aktiv Söhbətlər" },
                        },
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatbotStatistics;