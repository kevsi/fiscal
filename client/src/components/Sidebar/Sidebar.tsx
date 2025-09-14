import { NavLink } from "react-router-dom";
import { Button } from "primereact/button";
import { useAppStore } from "../../common/stores/app.store";
import "./Sidebar.scss";

interface SidebarProps {
  className?: string;
  onLogout?: () => void;
}

export default function Sidebar({ className = "", onLogout }: SidebarProps) {
  const { userSession } = useAppStore();
  return (
    <aside className={`Sidebar ${className}`}>
      <div className="Sidebar-header">
        <h1 className="Sidebar-title">
          <span>Fiscal</span>
          <span className="highlight">Sync</span>
        </h1>
      </div>

      <nav className="Sidebar-nav">
        <div className="Sidebar-nav-group">
          <NavLink to="/" className="Sidebar-nav-item" end>
            <i className="pi pi-chart-bar" />
            <span>Tableau de bord</span>
          </NavLink>
        </div>

        <div className="Sidebar-nav-group">
          <h2 className="Sidebar-nav-title">Notes d'accords</h2>
          <NavLink to="/payments" className="Sidebar-nav-item">
            <i className="pi pi-arrow-down" />
            <span>Versements</span>
          </NavLink>
          <NavLink to="/restitutions" className="Sidebar-nav-item">
            <i className="pi pi-arrow-up" />
            <span>Restitutions</span>
          </NavLink>
          <NavLink to="/stations" className="Sidebar-nav-item">
            <i className="pi pi-building" />
            <span>Postes</span>
          </NavLink>
        </div>

        <div className="Sidebar-nav-group">
          <h2 className="Sidebar-nav-title">Administration</h2>
          <NavLink to="/users" className="Sidebar-nav-item">
            <i className="pi pi-users" />
            <span>Utilisateurs</span>
          </NavLink>
          <NavLink to="/parametres" className="Sidebar-nav-item">
            <i className="pi pi-cog" />
            <span>Paramètres</span>
          </NavLink>
        </div>
      </nav>

      <div className="Sidebar-footer">
        {userSession && (
          <div className="Sidebar-user">
            <div className="Sidebar-user-avatar">
              {userSession.firstName.charAt(0)}{userSession.lastName.charAt(0)}
            </div>
            <div className="Sidebar-user-info">
              <div className="Sidebar-user-name">
                {userSession.firstName} {userSession.lastName}
              </div>
              <div className="Sidebar-user-role">
                {userSession.role === 'super-admin' ? 'Super Administrateur' : 
                 userSession.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
              </div>
            </div>
          </div>
        )}
        
        <Button 
          severity="secondary"
          outlined
          className="p-button-sm w-full"
          onClick={onLogout}
        >
          <i className="pi pi-sign-out mr-2" />
          <span>Déconnexion</span>
        </Button>
      </div>
    </aside>
  );
}
