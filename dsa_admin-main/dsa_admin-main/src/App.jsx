import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import Muraciet from "./components/Muraciet";
import Elaqe from "./components/Elaqe";
import Qeydiyyat from "./components/Qeydiyyat";
import Bootcamps from "./components/Bootcamps";
import BootcampLevels from "./components/BootcampLevels";
import Telimler from "./components/Telimler";
import Metinler from "./components/Metinler";
import Sessiyalar from "./components/Sessiyalar";
import Numayisler from "./components/Numayisler";
import Sillabuslar from "./components/Sillabuslar";
import Telimciler from "./components/Telimciler";
import Muellimler from "./components/Muellimler";
import Mezunlar from "./components/Mezunlar";
import FAQ from "./components/FAQ";
import Sidebar from "./components/Sidebar";
import MailList from "./components/MailList";
import Login from "./components/Login";
import ChatbotStatistics from "./components/ChatbotStatistics";
import Program from "./components/Program";
import ProgramUpload from "./components/ProgramUpload";
import Sertifikatlar from "./components/sertifikatlar";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const authStatus = localStorage.getItem("isAuthenticated") === "true";
    setIsAuthenticated(authStatus);
  }, []);

  return isAuthenticated ? (
    <Router>
      <div className="wrapper">
        <Sidebar />
        <div className="content-wrapper">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/muraciet" element={<Muraciet />} />
            <Route path="/elaqe" element={<Elaqe />} />
            <Route path="/qeydiyyat" element={<Qeydiyyat />} />
            <Route path="/bootcamps" element={<Bootcamps />} />
            <Route path="/bootcamplevels" element={<BootcampLevels />} />
            <Route path="/telimler" element={<Telimler />} />
            <Route path="/metinler" element={<Metinler />} />
            <Route path="/sessiyalar" element={<Sessiyalar />} />
            <Route path="/numayisler" element={<Numayisler />} />
            <Route path="/sillabuslar" element={<Sillabuslar />} />
            <Route path="/maillist" element={<MailList />} />
            <Route path="/program-upload" element={<ProgramUpload />} />
            <Route path="/sertifikatlar"  element= {<Sertifikatlar/>}/>
            <Route path="/program" element={<Program />} />
            <Route path="/telimciler" element={<Telimciler />} />
            <Route path="/muellimler" element={<Muellimler />} />
            <Route path="/mezunlar" element={<Mezunlar />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/chatbot-statistics" element={<ChatbotStatistics />} />
          </Routes>
        </div>
        <footer className="main-footer">
          <strong>dsa.az © 2025</strong>
        </footer>
      </div>
    </Router>
  ) : (
    <Login onLogin={setIsAuthenticated} />
  );
}

export default App;
