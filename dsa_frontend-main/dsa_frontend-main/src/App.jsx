import { Route, Routes } from "react-router-dom";
import Layout from "./layout/Layout";
import Home from "./Home/Home";
import "./App.css";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
import RequestPage from "./RequestPage/RequestPage";
import ProgramPage from "./ProgramPage/ProgramPage";
import "aos/dist/aos.css";
import AOS from "aos";
import { Bounce, ToastContainer } from "react-toastify";
import Verification from "./components/Verification/Verification";
import NotFound from "./components/NotFound/NotFound";
import Certificate from "./components/Certificate/Certificate";
import SnowEffect from "./components/SnowEffect/SnowEffect";
import Detail from "./components/Details/Detail";
function App() {
  AOS.init({
    duration: 1000,
    once: true,
  });
  return (
    <>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/muraciet" element={<RequestPage />} />
          <Route path="/program/:slug" element={<ProgramPage />} />
          <Route path="/telim/:id" element={<Detail />} />
          <Route path="/verification" element={<Verification />} />
          <Route path="/certificate/:id" element={<Certificate />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={5000}
        transition={Bounce}
      />
    </>
  );
}

export default App;
