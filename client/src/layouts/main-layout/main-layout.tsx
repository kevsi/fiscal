import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import { logout } from "../../common/helpers/auth.helper";
import { useAppStore } from "../../common/stores/app.store";
import "./main-layout.scss";

export default function MainLayout() {
  const navigate = useNavigate();

  const { clearUserSession } = useAppStore();
  
  const handleLogout = async () => {
    try {
      await logout();
      clearUserSession();
      navigate("/");
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
    }
  };

  return (
    <div className="MainLayout">
      <Sidebar className="MainLayout-sidebar" onLogout={handleLogout} />
      <main className="MainLayout-content">
        <Outlet />
      </main>
    </div>
  );
}
