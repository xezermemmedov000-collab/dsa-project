import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isTrainingMenuOpen, setIsTrainingMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const toggleTrainingMenu = (e) => {
    e.preventDefault();
    setIsTrainingMenuOpen(!isTrainingMenuOpen);
  };

  return (
    <>
      <button className="sidebar-toggle-btn" onClick={toggleSidebar}>
        <i className="fas fa-bars"></i>
      </button>

      <aside
        className={`main-sidebar sidebar-dark-primary elevation-4 ${
          isSidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <a href="#" className="brand-link text-center">
          <span className="brand-text font-weight-light text-uppercase letter-spacing-1">
            dsa.az
          </span>
        </a>

        <div className="sidebar">
          <nav className="mt-3">
            <ul
              className="nav nav-pills nav-sidebar flex-column"
              data-widget="treeview"
              role="menu"
              data-accordion="false"
            >
              <li className="nav-item">
                <Link
                  to="/"
                  className={`nav-link ${isActive("/") ? "active" : ""}`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i className="nav-icon fas fa-tachometer-alt text-info"></i>
                  <p>Dashboard</p>
                </Link>
              </li>

              <li
                className={`nav-item has-treeview ${
                  isTrainingMenuOpen ? "menu-open" : ""
                }`}
              >
                <a href="#" className="nav-link" onClick={toggleTrainingMenu}>
                  <i className="nav-icon fas fa-chalkboard-teacher text-success"></i>
                  <p>
                    Təlim Yarat
                    <i
                      className={`fas fa-angle-${
                        isTrainingMenuOpen ? "down" : "left"
                      } right`}
                    ></i>
                  </p>
                </a>
                <ul
                  className="nav nav-treeview"
                  style={{ display: isTrainingMenuOpen ? "block" : "none" }}
                >
                  {[
                    { path: "/telimler", label: "Təlimlər" },
                    { path: "/metinler", label: "Təlim Content" },
                    { path: "/sillabuslar", label: "Sillabuslar" },
                    { path: "/sessiyalar", label: "Sessiyalar" },
                    { path: "/telimciler", label: "Təlimçilər" },
                    { path: "/numayisler", label: "Nümayişlər" },
                  ].map((item) => (
                    <li className="nav-item" key={item.path}>
                      <Link
                        to={item.path}
                        className={`nav-link ${
                          isActive(item.path) ? "active" : ""
                        }`}
                        onClick={() => setIsSidebarOpen(false)}
                      >
                        <i
                          className={`far fa-circle nav-icon ${
                            isActive(item.path) ? "text-white" : "text-success"
                          }`}
                        ></i>
                        <p>{item.label}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>

              <li className="nav-item">
                <Link
                  to="/bootcamps"
                  className={`nav-link ${
                    isActive("/bootcamps") ? "active" : ""
                  }`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i className="nav-icon fas fa-book text-primary"></i>
                  <p>Bootcamps</p>
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/bootcamplevels"
                  className={`nav-link ${
                    isActive("/bootcamplevels") ? "active" : ""
                  }`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i className="nav-icon fas fa-book-open text-primary"></i>
                  <p>Bootcamp Səviyyələri</p>
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/muellimler"
                  className={`nav-link ${
                    isActive("/muellimler") ? "active" : ""
                  }`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i className="nav-icon fas fa-user-graduate text-purple"></i>
                  <p>Müəllimlər</p>
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/mezunlar"
                  className={`nav-link ${
                    isActive("/mezunlar") ? "active" : ""
                  }`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i className="nav-icon fas fa-graduation-cap text-teal"></i>
                  <p>Məzunlar</p>
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/muraciet"
                  className={`nav-link ${
                    isActive("/muraciet") ? "active" : ""
                  }`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i className="nav-icon fas fa-file-alt text-warning"></i>
                  <p>Bootcamp Müraciətləri</p>
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/qeydiyyat"
                  className={`nav-link ${
                    isActive("/qeydiyyat") ? "active" : ""
                  }`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i className="nav-icon fas fa-user-plus text-yellow"></i>
                  <p>Custom. Müraciətlər</p>
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="/sertifikatlar"
                  className={`nav-link ${
                    isActive("/sertifikatlar") ? "active" : ""
                  }`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i
                    className="nav-icon fas fa-file-alt"
                    style={{ color: "#74C0FC" }}
                  ></i>
                  <p>Sertifikatlar</p>
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="/program-upload"
                  className={`nav-link ${
                    isActive("/program-upload") ? "active" : ""
                  }`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i
                    className="nav-icon fas fa-file-alt"
                    style={{ color: "#74C0FC" }}
                  ></i>
                  <p>Programlar</p>
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/program"
                  className={`nav-link ${isActive("/program") ? "active" : ""}`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i
                    className="nav-icon fas fa-file-alt"
                    style={{ color: "#74C0FC" }}
                  ></i>
                  <p>Programı Yükleyenler</p>
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/elaqe"
                  className={`nav-link ${isActive("/elaqe") ? "active" : ""}`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i className="nav-icon fas fa-envelope text-orange"></i>
                  <p>Əlaqə</p>
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/maillist"
                  className={`nav-link ${
                    isActive("/maillist") ? "active" : ""
                  }`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i className="nav-icon fas fa-mail-bulk text-cyan"></i>
                  <p>Mail Siyahısı</p>
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/faq"
                  className={`nav-link ${isActive("/faq") ? "active" : ""}`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i className="nav-icon fas fa-question-circle text-gray"></i>
                  <p>FAQ</p>
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/chatbot-statistics"
                  className={`nav-link ${
                    isActive("/chatbot-statistics") ? "active" : ""
                  }`}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <i className="nav-icon fas fa-chart-line text-info"></i>
                  <p>Chatbot Statistikaları</p>
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
