import { TabView, TabPanel } from "primereact/tabview";
import DepartmentSettings from "../../components/DepartmentSettings/DepartmentSettings";
import PaymentMethodSettings from "../../components/PaymentMethodSettings/PaymentMethodSettings";
import PaymentNatureSettings from "../../components/PaymentNatureSettings/PaymentNatureSettings";
import CitySettings from "../../components/CitySettings/CitySettings";
import "./Settings.scss";

export default function Settings() {
  return (
    <div className="Settings">
      <div className="Settings-header">
        <h1>Paramètres</h1>
      </div>

      <div className="Settings-content">
        <TabView>
          <TabPanel header="Général">
            <div className="Settings-section">
              <DepartmentSettings />
              <div className="Settings-divider" />
              <CitySettings />
            </div>
          </TabPanel>

          <TabPanel header="Notes d'accord">
            <div className="Settings-section">
              <PaymentMethodSettings />
              <div className="Settings-divider" />
              <PaymentNatureSettings />
            </div>
          </TabPanel>
        </TabView>
      </div>
    </div>
  );
}
