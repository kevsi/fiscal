import { useEffect, useState } from "react";
import "./main.scss";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layouts/main-layout/main-layout";
import { AuthLayout } from "./layouts/auth-layout/auth-layout";
import Dashboard from "./pages/Dashboard/Dashboard";
import Settings from "./pages/Settings/Settings";
import Stations from "./pages/Stations/Stations";
import Payments from "./pages/Payments/Payments";
import Users from "./pages/Users/Users";
import { useAppStore } from "./common/stores/app.store";
import { checkSuperAdmin } from "./common/queries/auth.queries";
import Loader from "./common/components/loader/Loader";
import { initializeUserSession } from "./common/helpers/auth.helper";
import Restitutions from "./pages/Restitutions/Restitutions";

function App() {
  const userSession = useAppStore((state) => state.userSession);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasSuperAdmin, setHasSuperAdmin] = useState<boolean | null>(null);

  const initializeApp = async () => {
    try {
      // Vérifier si un super admin existe
      const response = await checkSuperAdmin();
      setHasSuperAdmin(response.hasSuperAdmin);

      // Vérifier si l'utilisateur a une session valide
      await initializeUserSession();
    } catch (error) {
      console.error("Error initializing app:", error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 100);
    }
  };

  useEffect(() => {
    if (!userSession) {
      setIsAuthenticated(false);
      return;
    }
    setIsAuthenticated(true);
  }, [userSession]);

  useEffect(() => {
    initializeApp();
  }, []);

  if (loading) {
    return (
      <div className="Welcome">
        <div className="Welcome-container">
          <div className="Welcome-content">
            <h1 className="Welcome-title">
              <span>Fiscal</span>
              <span className="highlight">Sync</span>
            </h1>
            <Loader
              text="Initialisation de l'application..."
              variant="horizontal"
            />
          </div>
        </div>
      </div>
    );
  }

  if (!hasSuperAdmin) {
    return <AuthLayout mode="setup" />;
  }

  if (!isAuthenticated) {
    return <AuthLayout mode="login" />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="parametres" element={<Settings />} />
          <Route path="stations" element={<Stations />} />
          <Route path="payments" element={<Payments />} />
          <Route path="restitutions" element={<Restitutions />} />
          <Route path="users" element={<Users />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
