import { Outlet } from "react-router-dom";
import Footer from "../components/Footer/Footer";
import Headers from "../components/Header/Headers";
import "./Layout.css";
import { ActiveIndexProvider } from "../components/Context/ActiveIndexContext";

const Layout = () => {
  return (
    <ActiveIndexProvider>
      <div className="flex flex-col justify-between h-[100vh]">
        <header>
          <Headers />
        </header>
        <main>
          <Outlet />
        </main>
        <footer>
          <Footer />
        </footer>
      </div>
    </ActiveIndexProvider>
  );
};

export default Layout;
