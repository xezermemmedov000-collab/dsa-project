import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Bar, Pie, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import Modal from "react-modal";
import * as FileSaver from "file-saver";
import ExcelJS from "exceljs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

Modal.setAppElement("#root");

const getGoogleAccessToken = async () => {
  const clientEmail = import.meta.env.VITE_GOOGLE_ANALYTICS_CLIENT_EMAIL;
  const privateKey = import.meta.env.VITE_GOOGLE_ANALYTICS_PRIVATE_KEY.replace(
    /\\n/g,
    "\n"
  );
  const scope = "https://www.googleapis.com/auth/analytics.readonly";

  try {
    const key = await crypto.subtle.importKey(
      "pkcs8",
      pemToArrayBuffer(privateKey),
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const jwtHeader = { alg: "RS256", typ: "JWT" };
    const jwtPayload = {
      iss: clientEmail,
      scope,
      aud: "https://oauth2.googleapis.com/token",
      exp: Math.floor(Date.now() / 1000) + 3600,
      iat: Math.floor(Date.now() / 1000),
    };

    const encoder = new TextEncoder();
    const header = btoa(JSON.stringify(jwtHeader))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const payload = btoa(JSON.stringify(jwtPayload))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const unsignedToken = `${header}.${payload}`;

    const signature = await crypto.subtle.sign(
      "RSASSA-PKCS1-v1_5",
      key,
      encoder.encode(unsignedToken)
    );
    const signatureBase64 = arrayBufferToBase64(signature)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const jwt = `${unsignedToken}.${signatureBase64}`;

    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: jwt,
      }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Token alınmadı");
    return data.access_token;
  } catch (error) {
    console.error("Access token alınmadı:", error);
    throw error;
  }
};

function pemToArrayBuffer(pem) {
  const b64Lines = pem.replace(/(-----(BEGIN|END) PRIVATE KEY-----|\n)/g, "");
  const b64 = atob(b64Lines);
  const buffer = new Uint8Array(b64.length);
  for (let i = 0; i < b64.length; i++) {
    buffer[i] = b64.charCodeAt(i);
  }
  return buffer.buffer;
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const Dashboard = () => {
  const [stats, setStats] = useState({
    muracietCount: 0,
    elaqeCount: 0,
    qeydiyyatCount: 0,
    totalRecords: 0,
    visitors: 0,
    sources: {},
    pageViews: {},
    recentActivity: [],
    visitorTrend: [],
    sourceTrends: {},
  });
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("7daysAgo");
  const [customDateRange, setCustomDateRange] = useState({
    startDate: "",
    endDate: "",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSource, setSelectedSource] = useState(null);

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchData = async () => {
      try {
        await fetchStats();
        await fetchGoogleAnalyticsData();
      } catch (error) {
        console.error("Veri çəkmə xətası:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    const interval = setInterval(() => {
      fetchStats();
      fetchGoogleAnalyticsData();
    }, 30000);

    return () => clearInterval(interval);
  }, [dateRange, customDateRange]);

  const fetchStats = async () => {
    try {
      const [muracietRes, elaqeRes, qeydiyyatRes] = await Promise.all([
        fetch(`${API_BASE_URL}/muraciet/`).then((res) => res.json()),
        fetch(`${API_BASE_URL}/elaqe/`).then((res) => res.json()),
        fetch(`${API_BASE_URL}/qeydiyyat/`).then((res) => res.json()),
      ]);

      const muracietData = Array.isArray(muracietRes) ? muracietRes : [];
      const elaqeData = Array.isArray(elaqeRes) ? elaqeRes : [];
      const qeydiyyatData = Array.isArray(qeydiyyatRes) ? qeydiyyatRes : [];

      const totalRecords =
        muracietData.length + elaqeData.length + qeydiyyatData.length;

      const recentActivity = [
        ...muracietData.map((item) => ({
          type: "Müraciət",
          name:
            item.name && item.surname
              ? `${item.name} ${item.surname}`
              : "Naməlum",
          date: item.created_at || new Date().toISOString(),
        })),
        ...elaqeData.map((item) => ({
          type: "Əlaqə",
          name:
            item.name && item.surname
              ? `${item.name} ${item.surname}`
              : "Naməlum",
          date: item.created_at || new Date().toISOString(),
        })),
        ...qeydiyyatData.map((item) => ({
          type: "Qeydiyyat",
          name:
            item.name && item.surname
              ? `${item.name} ${item.surname}`
              : "Naməlum",
          date: item.created_at || new Date().toISOString(),
        })),
      ]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

      setStats((prevStats) => ({
        ...prevStats,
        muracietCount: muracietData.length,
        elaqeCount: elaqeData.length,
        qeydiyyatCount: qeydiyyatData.length,
        totalRecords,
        recentActivity,
      }));
    } catch (error) {
      console.error("Verilər alınmadı:", error);
      toast.error("Verilər yüklənə bilmədi!");
    }
  };

const fetchGoogleAnalyticsData = async () => {
  try {
    const accessToken = await getGoogleAccessToken();
    const propertyId = import.meta.env.VITE_GOOGLE_ANALYTICS_PROPERTY_ID;

    const startDate = dateRange === "custom" ? customDateRange.startDate : dateRange;
    const endDate = dateRange === "custom" ? customDateRange.endDate : "today";

    if (!startDate) {
      console.warn("Invalid date range, skipping GA fetch.");
      return;
    }

    // Helper to run a report and handle errors
    const runReport = async (requestBody, reportName) => {
      const response = await fetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );
      const data = await response.json();
      console.log(`${reportName} Response:`, JSON.stringify(data, null, 2)); // Debug log
      console.log(`${reportName} Row Count:`, data.rowCount || 0); // Added for debugging

      if (!response.ok || data.error) {
        const errorMsg = data.error?.message || `HTTP ${response.status}`;
        console.error(`${reportName} Error:`, data);
        throw new Error(`${reportName} failed: ${errorMsg}`);
      }
      return data;
    };

    // Report 1: Visitors and daily trend (add keepEmptyRows for 0 days)
    const visitorData = await runReport(
      {
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: "date" }],
        metrics: [{ name: "activeUsers" }],
        keepEmptyRows: true, // Include days with 0 users
      },
      "Visitor Report"
    );

    // Report 2: Sources
    const sourceData = await runReport(
      {
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: "sessionSource" }],
        metrics: [{ name: "activeUsers" }],
      },
      "Source Report"
    );

    // Report 3: Page views
    const pageData = await runReport(
      {
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: "pagePath" }],
        metrics: [{ name: "screenPageViews" }],
      },
      "Page Report"
    );

    // Report 4: Source trends (add keepEmptyRows for 0 combos)
    const sourceTrendData = await runReport(
      {
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: "date" }, { name: "sessionSource" }],
        metrics: [{ name: "activeUsers" }],
        keepEmptyRows: true, // Include empty date-source combos
      },
      "Source Trend Report"
    );

    // Process visitor trend
    const visitorTrend = visitorData.rows?.map((row) => ({
      date: row.dimensionValues[0].value,
      count: parseInt(row.metricValues[0].value) || 0,
    })) || [];

    const totalVisitors = visitorTrend.reduce((sum, item) => sum + item.count, 0);

    const sources = {};
    sourceData.rows?.forEach((row) => {
      let source = row.dimensionValues[0].value;
      if (!source) source = "(direct/not set)";
      sources[source] = parseInt(row.metricValues[0].value) || 0;
    });

    const sourceTrends = {};
    sourceTrendData.rows?.forEach((row) => {
      let source = row.dimensionValues[1].value;
      if (!source) source = "(direct/not set)";
      const date = row.dimensionValues[0].value;
      const count = parseInt(row.metricValues[0].value) || 0;
      if (!sourceTrends[source]) sourceTrends[source] = [];
      sourceTrends[source].push({ date, count });
    });
    Object.keys(sourceTrends).forEach((source) => {
      sourceTrends[source].sort((a, b) => new Date(a.date) - new Date(b.date));
    });

    const pageViews = {};
    pageData.rows?.forEach((row) => {
      const page = row.dimensionValues[0].value;
      if (page === "/" || page.startsWith("/telim/")) {
        const views = parseInt(row.metricValues[0].value) || 0;
        const label = page === "/" ? "Ana Səhifə" : "Təlim Detal Səhifəsi";
        pageViews[label] = (pageViews[label] || 0) + views;
      }
    });

    setStats((prevStats) => ({
      ...prevStats,
      visitors: totalVisitors,
      sources,
      sourceTrends,
      pageViews,
      visitorTrend,
    }));

    if (totalVisitors === 0 && Object.keys(sources).length === 0 && Object.keys(pageViews).length === 0) {
      toast.info("Seçilən tarix aralığında verilər tapılmadı. Daha geniş aralıq sınayın.");
    }
  } catch (error) {
    console.error("Google Analytics veriləri alınmadı:", error);
    toast.error("Analitik verilər yüklənə bilmədi!");
  }
};

  const exportToCSV = async (data, filename) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Sheet1");

    let csvData = [];
    if (filename.includes("Kaynak Paylaşımı")) {
      csvData.push(["Kaynak", "Ziyarətçi Sayı"]);
      Object.entries(data).forEach(([source, count]) => {
        csvData.push([source, count]);
      });
    } else if (filename.includes("Ziyarətçi Trendi")) {
      csvData.push(["Tarix", "Ziyarətçi Sayı"]);
      data.forEach((item) => {
        csvData.push([item.date, item.count]);
      });
    } else if (filename.includes("Səhifə Görünüşləri")) {
      csvData.push(["Səhifə", "Görünüş Sayı"]);
      Object.entries(data).forEach(([page, views]) => {
        csvData.push([page, views]);
      });
    }

    csvData.forEach((row) => {
      worksheet.addRow(row);
    });

    const csvBuffer = await workbook.csv.writeBuffer();
    const blob = new Blob([csvBuffer], { type: "text/csv;charset=utf-8;" });
    FileSaver.saveAs(blob, `${filename}.csv`);
  };

  const exportToPDF = (data, filename) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(filename, 14, 20);

    const tableData = [];
    if (filename.includes("Kaynak Paylaşımı")) {
      tableData.push(["Kaynak", "Ziyarətçi Sayı"]);
      Object.entries(data).forEach(([source, count]) => {
        tableData.push([source, count]);
      });
    } else if (filename.includes("Ziyarətçi Trendi")) {
      tableData.push(["Tarix", "Ziyarətçi Sayı"]);
      data.forEach((item) => {
        tableData.push([item.date, item.count]);
      });
    } else if (filename.includes("Səhifə Görünüşləri")) {
      tableData.push(["Səhifə", "Görünüş Sayı"]);
      Object.entries(data).forEach(([page, views]) => {
        tableData.push([page, views]);
      });
    }

    if (tableData.length === 1) {
      console.warn("Tablo için veri bulunamadı.");
      return;
    }

    autoTable(doc, {
      head: [tableData[0]],
      body: tableData.slice(1),
      startY: 30,
    });

    doc.save(`${filename}.pdf`);
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          font: { size: 14 },
          color: "#333",
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleFont: { size: 16 },
        bodyFont: { size: 14 },
        padding: 10,
      },
    },
    onClick: (event, elements, chart) => {
      if (chart === sourcesPieChart && elements.length > 0) {
        const index = elements[0].index;
        const source = chart.data.labels[index];
        setSelectedSource(source);
        setIsModalOpen(true);
      }
    },
  };

  const sourcesPieData = {
    labels: Object.keys(stats.sources),
    datasets: [
      {
        data: Object.values(stats.sources),
        backgroundColor: [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
        ],
        borderColor: "#fff",
        borderWidth: 2,
        hoverOffset: 20,
      },
    ],
  };

  const pageViewsBarData = {
    labels: Object.keys(stats.pageViews),
    datasets: [
      {
        label: "Səhifə Görünüşləri",
        data: Object.values(stats.pageViews),
        backgroundColor: "rgba(75, 192, 192, 0.7)",
        borderColor: "rgba(75, 192, 192, 1)",
        borderWidth: 2,
        borderRadius: 8,
        barThickness: 25,
        hoverBackgroundColor: "rgba(75, 192, 192, 1)",
      },
    ],
  };

  const visitorTrendLineData = {
    labels: stats.visitorTrend.map((item) => item.date),
    datasets: [
      {
        label: "Ziyarətçi Sayı",
        data: stats.visitorTrend.map((item) => item.count),
        fill: true,
        backgroundColor: "rgba(54, 162, 235, 0.3)",
        borderColor: "#36A2EB",
        borderWidth: 3,
        tension: 0.4,
        pointRadius: 5,
        pointBackgroundColor: "#36A2EB",
        pointBorderColor: "#fff",
        pointHoverRadius: 7,
      },
    ],
  };

  const sourceTrendLineData = selectedSource
    ? {
        labels:
          stats.sourceTrends[selectedSource]?.map((item) => item.date) || [],
        datasets: [
          {
            label: `${selectedSource} - Ziyarətçi Sayı`,
            data:
              stats.sourceTrends[selectedSource]?.map((item) => item.count) ||
              [],
            fill: true,
            backgroundColor: "rgba(54, 162, 235, 0.3)",
            borderColor: "#36A2EB",
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 5,
            pointBackgroundColor: "#36A2EB",
            pointBorderColor: "#fff",
            pointHoverRadius: 7,
          },
        ],
      }
    : { labels: [], datasets: [] };

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    window.location.reload();
  };

  return (
    <div className="content">
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h1 className="text-center mb-0">İdarəetmə Paneli</h1>
          <div className="d-flex align-items-center gap-3">
            <button className="btn btn-danger" onClick={handleLogout}>
              Çıxış
            </button>
          </div>
        </div>
        {loading && (
          <div className="text-center">
            <p>Yüklənir...</p>
          </div>
        )}
        {!loading && (
          <>
            <div className="card shadow-sm bg-light rounded mb-4 p-4">
              <h5 className="card-title mb-3 text-primary">
                Tarix Aralığı Seçin
              </h5>
              <div className="d-flex flex-column flex-md-row align-items-md-center gap-3">
                <select
                  className="form-select shadow-sm"
                  style={{
                    maxWidth: "250px",
                    borderRadius: "8px",
                    borderColor: "#ced4da",
                    padding: "10px",
                    fontSize: "16px",
                  }}
                  value={dateRange}
                  onChange={(e) => {
                    setDateRange(e.target.value);
                    if (e.target.value !== "custom") {
                      setCustomDateRange({ startDate: "", endDate: "" });
                    }
                  }}
                >
                  <option value="7daysAgo">Son 7 Gün</option>
                  <option value="30daysAgo">Son 30 Gün</option>
                  <option value="custom">Xüsusi Tarix Aralığı</option>
                </select>
                {dateRange === "custom" && (
                  <div className="d-flex flex-column flex-sm-row gap-2">
                    <input
                      type="date"
                      className="form-control shadow-sm"
                      style={{
                        maxWidth: "180px",
                        borderRadius: "8px",
                        padding: "10px",
                        fontSize: "16px",
                      }}
                      value={customDateRange.startDate}
                      onChange={(e) =>
                        setCustomDateRange({
                          ...customDateRange,
                          startDate: e.target.value,
                        })
                      }
                    />
                    <input
                      type="date"
                      className="form-control shadow-sm"
                      style={{
                        maxWidth: "180px",
                        borderRadius: "8px",
                        padding: "10px",
                        fontSize: "16px",
                      }}
                      value={customDateRange.endDate}
                      onChange={(e) =>
                        setCustomDateRange({
                          ...customDateRange,
                          endDate: e.target.value,
                        })
                      }
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="row">
              <div className="col-lg-3 col-md-6 mb-4">
                <div className="info-box shadow-sm">
                  <span className="info-box-icon bg-primary elevation-1">
                    <i className="far fa-envelope"></i>
                  </span>
                  <div className="info-box-content">
                    <span className="info-box-text">Müraciətlər</span>
                    <span className="info-box-number">
                      {stats.muracietCount} ədəd
                    </span>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-6 mb-4">
                <div className="info-box shadow-sm">
                  <span className="info-box-icon bg-success elevation-1">
                    <i className="fa-solid fa-phone"></i>
                  </span>
                  <div className="info-box-content">
                    <span className="info-box-text">Əlaqələr</span>
                    <span className="info-box-number">
                      {stats.elaqeCount} ədəd
                    </span>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-6 mb-4">
                <div className="info-box shadow-sm">
                  <span className="info-box-icon bg-warning elevation-1">
                    <i className="far fa-flag"></i>
                  </span>
                  <div className="info-box-content">
                    <span className="info-box-text">Qeydiyyatlar</span>
                    <span className="info-box-number">
                      {stats.qeydiyyatCount} ədəd
                    </span>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-6 mb-4">
                <div className="info-box shadow-sm">
                  <span className="info-box-icon bg-info elevation-1">
                    <i className="fas fa-database"></i>
                  </span>
                  <div className="info-box-content">
                    <span className="info-box-text">Ümumi Qeydlər</span>
                    <span className="info-box-number">
                      {stats.totalRecords} ədəd
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-4 mb-4">
                <div className="card shadow-sm">
                  <div className="card-header">
                    <h3>Ziyarətçi Sayı</h3>
                  </div>
                  <div className="card-body text-center">
                    <h4 className="text-primary">{stats.visitors} ədəd</h4>
                  </div>
                </div>
              </div>
              <div className="col-lg-4 mb-4">
                <div className="card shadow-sm">
                  <div className="card-header">
                    <h3>Mənbə Paylaşımı</h3>
                    <button
                      className="btn btn-sm btn-primary me-2"
                      onClick={() =>
                        exportToCSV(stats.sources, "Mənbə Paylaşımı")
                      }
                    >
                      CSV Endir
                    </button>
                    <button
                      className="btn btn-sm btn-secondary mx-2"
                      onClick={() =>
                        exportToPDF(stats.sources, "Mənbə Paylaşımı")
                      }
                    >
                      PDF Endir
                    </button>
                  </div>
                  <div className="card-body" style={{ height: "300px" }}>
                    <Pie
                      ref={(ref) => (sourcesPieChart = ref)}
                      data={sourcesPieData}
                      options={chartOptions}
                    />
                  </div>
                </div>
              </div>
              <div className="col-lg-4 mb-4">
                <div className="card shadow-sm">
                  <div className="card-header">
                    <h3>Ən Çox Ziyarət Edilən Səhifələr</h3>
                    <button
                      className="btn btn-sm btn-primary me-2"
                      onClick={() =>
                        exportToCSV(stats.pageViews, "Səhifə Görünüşləri")
                      }
                    >
                      CSV Endir
                    </button>
                    <button
                      className="btn btn-sm btn-secondary mx-2"
                      onClick={() =>
                        exportToPDF(stats.pageViews, "Səhifə Görünüşləri")
                      }
                    >
                      PDF Endir
                    </button>
                  </div>
                  <div className="card-body" style={{ height: "300px" }}>
                    <Bar data={pageViewsBarData} options={chartOptions} />
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-6 mb-4">
                <div className="card shadow-sm">
                  <div className="card-header">
                    <h3>
                      {dateRange === "7daysAgo"
                        ? "Son 7 Gün"
                        : dateRange === "30daysAgo"
                        ? "Son 30 Gün"
                        : "Xüsusi Tarix Aralığı"}{" "}
                      Ziyarətçi Trendi
                    </h3>
                    <button
                      className="btn btn-sm btn-primary me-2"
                      onClick={() =>
                        exportToCSV(stats.visitorTrend, "Ziyarətçi Trendi")
                      }
                    >
                      CSV Endir
                    </button>
                    <button
                      className="btn btn-sm btn-secondary mx-2"
                      onClick={() =>
                        exportToPDF(stats.visitorTrend, "Ziyarətçi Trendi")
                      }
                    >
                      PDF Endir
                    </button>
                  </div>
                  <div className="card-body" style={{ height: "300px" }}>
                    <Line data={visitorTrendLineData} options={chartOptions} />
                  </div>
                </div>
              </div>
              <div className="col-lg-6 mb-4">
                <div className="card shadow-sm">
                  <div className="card-header">
                    <h3>Son Fəaliyyətlər</h3>
                  </div>
                  <div className="card-body">
                    <table className="table table-striped table-hover">
                      <thead>
                        <tr>
                          <th>Növ</th>
                          <th>Ad</th>
                          <th>Tarix</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentActivity.length > 0 ? (
                          stats.recentActivity.map((item, index) => (
                            <tr key={index}>
                              <td>{item.type}</td>
                              <td>{item.name}</td>
                              <td>
                                {new Date(item.date).toLocaleDateString(
                                  "az-AZ"
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="3" className="text-center">
                              Heç bir fəaliyyət tapılmadı
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <Modal
              isOpen={isModalOpen}
              onRequestClose={() => setIsModalOpen(false)}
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
              <h2 className="mb-4 text-center">
                {selectedSource} - Ziyarətçi Trendi
              </h2>
              <div style={{ height: "400px" }}>
                <Line data={sourceTrendLineData} options={chartOptions} />
              </div>
              <button
                className="btn btn-secondary mt-4"
                onClick={() => setIsModalOpen(false)}
                style={{ padding: "10px 20px", borderRadius: "8px" }}
              >
                Bağla
              </button>
            </Modal>
          </>
        )}
      </div>
    </div>
  );
};

let sourcesPieChart = null;

export default Dashboard;
