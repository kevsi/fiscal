import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { Dialog } from "primereact/dialog";
import { ConfirmPopup } from "primereact/confirmpopup";
import { confirmPopup } from "primereact/confirmpopup";
import { MouseEvent, useEffect, useRef, useState } from "react";
import PaymentForm from "../../components/PaymentForm/PaymentForm";
import "./Payments.scss";
import { Toast } from "primereact/toast";
import { findAllStations, Station } from "../../common/queries/station.queries";
import {
  deleteStationPayment,
  findAllStationPayments,
  StationPayment,
} from "../../common/queries/station-payments.queries";

export default function Payments() {
  const [selectedStation, setSelectedStation] = useState<string | null>(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [isLoadingStations, setIsLoadingStations] = useState(false);
  const toastRef = useRef<Toast>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [isLoadingPayments, setIsLoadingPayments] = useState(false);
  const [payments, setPayments] = useState<StationPayment[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<StationPayment[]>(
    []
  );

  const fetchStations = async () => {
    setIsLoadingStations(true);
    try {
      const data = await findAllStations();
      setStations(data);
    } catch (error) {
      console.error("Erreur lors du chargement des postes:", error);
      toastRef.current?.replace({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les postes",
        life: 3000,
      });
    } finally {
      setIsLoadingStations(false);
    }
  };

  const fetchPayments = async () => {
    setIsLoadingPayments(true);
    try {
      const data = await findAllStationPayments();
      setPayments(data);
    } catch (error) {
      console.error("Erreur lors du chargement des versements:", error);
      toastRef.current?.replace({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les versements",
        life: 3000,
      });
    } finally {
      setIsLoadingPayments(false);
    }
  };

  const handleStationChange = (value: string | null) => {
    setSelectedStation(value);
    setFilteredPayments(
      value
        ? payments.filter((payment) => payment.station.code === value)
        : payments
    );
  };

  const formatAmount = (amount: number) => {
    return `${amount.toLocaleString("fr-FR")} F CFA`;
  };

  const stationTemplate = (payment: StationPayment) => {
    return (
      <div className="Payments-station">
        <span className="Payments-station-code">{payment.station.code}</span>
        <span className="Payments-station-name">{payment.station.name}</span>
      </div>
    );
  };

  const naturesTemplate = (payment: StationPayment) => {
    const displayNatures = payment.natures;
    // const remainingCount = payment.natures.length - 5;

    const getPeriodLabel = (period: "previous" | "current" | "prior") => {
      switch (period) {
        case "previous":
          return "Précédent";
        case "current":
          return "Courant";
        case "prior":
          return "Antérieur";
        default:
          return "";
      }
    };

    return (
      <div className="Payments-natures">
        {displayNatures.map((nature, index) => (
          <div key={index} className="Payments-natures-item">
            <span className="Payments-natures-type">{nature.name}</span>
            <b className="Payments-natures-period">
              {getPeriodLabel(nature.period)}
            </b>
            <span className="Payments-natures-amount">
              {formatAmount(nature.amount)}
            </span>
          </div>
        ))}
        {/* {remainingCount > 0 && (
          <div className="Payments-natures-more">
            Et {remainingCount} plus...
          </div>
        )} */}
      </div>
    );
  };

  const paymentMethodTemplate = (payment: StationPayment) => {
    return (
      <span className={`Payments-method Payments-method--random`}>
        {payment.modeName}
      </span>
    );
  };

  const amountTemplate = (payment: StationPayment) => {
    return (
      <span className="Payments-amount">
        {formatAmount(payment.totalAmount)}
      </span>
    );
  };

  const dateTemplate = (payment: StationPayment) => {
    return (
      <span className="Payments-date">
        {new Date(payment.date).toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })}
      </span>
    );
  };

  const actionTemplate = (payment: StationPayment) => {
    return (
      <div className="Payments-actions">
        <Button
          icon="pi pi-trash"
          onClick={(event) => handleDelete(payment.id, event)}
          className="Payments-action-button"
        />
      </div>
    );
  };

  const handleDelete = (
    id: number,
    event: MouseEvent<HTMLButtonElement, globalThis.MouseEvent>
  ) => {
    confirmPopup({
      message: "Voulez-vous vraiment supprimer ce versement ?",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      defaultFocus: "reject",
      acceptClassName: "p-button-danger",
      target: event.currentTarget,
      accept: async () => {
        try {
          await deleteStationPayment(id);
          toastRef.current?.replace({
            severity: "success",
            summary: "Versement supprimé",
            detail: "Versement supprimé avec succès",
            life: 3000,
          });
          fetchPayments();
        } catch (error) {
          toastRef.current?.replace({
            severity: "error",
            summary: "Erreur",
            detail: "Impossible de supprimer le versement",
            life: 3000,
          });
        }
      },
      reject: () => {},
    });
  };

  useEffect(() => {
    fetchStations();
    fetchPayments();
  }, []);

  useEffect(() => {
    setFilteredPayments(payments);
  }, [payments]);

  if (isLoadingStations || isLoadingPayments) {
    return <div className="Payments-loading">Chargement...</div>;
  }

  return (
    <div className="Payments">
      <Toast ref={toastRef} />
      <ConfirmPopup />
      <div className="Payments-header">
        <h1>Versements</h1>
        <Button
          label="Nouvelle état de versement"
          icon="pi pi-plus"
          onClick={() => setShowPaymentForm(true)}
          className="Payments-header-button"
        />
      </div>

      <div className="Payments-filters">
        <div className="Payments-filter">
          <label>Filtrer par poste</label>
          <Dropdown
            value={selectedStation}
            options={stations.map((station) => ({
              label: `${station.code} (${station.name})`,
              value: station.code,
            }))}
            onChange={(e) => handleStationChange(e.value)}
            placeholder="Sélectionner un poste"
            className="Payments-filter-dropdown"
            showClear
          />
        </div>
      </div>

      <DataTable
        value={filteredPayments}
        paginator
        rows={10}
        rowsPerPageOptions={[10, 20, 50]}
        tableStyle={{ minWidth: "50rem" }}
        emptyMessage="Aucun versement trouvé"
        className="Payments-table"
        paginatorTemplate="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
        paginatorLeft={
          <>
            1 à {filteredPayments.length} sur {filteredPayments.length}
          </>
        }
        paginatorClassName="Payments-paginator"
      >
        <Column
          field="station"
          header="Poste"
          body={stationTemplate}
          sortable
          style={{ width: "25%" }}
        />
        <Column
          field="natures"
          header="Natures"
          body={naturesTemplate}
          style={{ width: "35%" }}
        />
        <Column
          field="totalAmount"
          header="Montant total"
          body={amountTemplate}
          sortable
          style={{ width: "15%" }}
        />
        <Column
          field="paymentMethod"
          header="Mode"
          body={paymentMethodTemplate}
          sortable
          style={{ width: "10%" }}
        />
        <Column
          field="date"
          header="Date"
          body={dateTemplate}
          sortable
          style={{ width: "15%" }}
        />
        <Column
          header="Actions"
          body={actionTemplate}
          style={{ width: "10%" }}
        />
      </DataTable>

      <Dialog
        header="Nouvelle état de versement"
        visible={showPaymentForm}
        onHide={() => setShowPaymentForm(false)}
        modal
        className="Payments-form-dialog"
        contentClassName="Payments-form-dialog-content"
      >
        <PaymentForm
          stations={stations}
          onSubmit={async () => {
            setShowPaymentForm(false);
            fetchPayments();
          }}
          onCancel={() => setShowPaymentForm(false)}
        />
      </Dialog>
    </div>
  );
}
