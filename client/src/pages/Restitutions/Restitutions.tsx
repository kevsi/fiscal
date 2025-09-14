import { useState, useRef, useEffect } from "react";
import { usePDF, Resolution, Margin } from "react-to-pdf";
import { Card } from "primereact/card";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { Button } from "primereact/button";
import { MultiSelect } from "primereact/multiselect";
import { DataTable, DataTableProps } from "primereact/datatable";
import { Column } from "primereact/column";
import { TabView, TabPanel } from "primereact/tabview";
import { Toast } from "primereact/toast";

// Définition des chemins d'images
const getAssetPath = (path: string) => {
  // Pour les environnements de développement et de production
  return new URL(`../../assets/images/${path}`, import.meta.url).href;
};

import "./Restitutions.scss";
import { findAllStations, Station } from "../../common/queries/station.queries";
import {
  findAllPaymentModes,
  PaymentMode,
} from "../../common/queries/payment-mode.queries";
import {
  findAllPaymentNatures,
  PaymentNature,
} from "../../common/queries/payment-nature.queries";
import { getRestitutions } from "../../common/queries/restitutions.queries";
import {
  PaymentNaturePeriod,
  StationPayment,
} from "../../common/queries/station-payments.queries";
import Loader from "../../common/components/loader/Loader";
import PrimereactClientConfig from "../../primereact-client-config";

interface FilterState {
  startDate: Date | null;
  endDate: Date | null;
  posteId: any;
  natureIds: number[];
  modeIds: number[];
}

interface SortState {
  field: string | null;
  order: "asc" | "desc" | null;
}

// Options pour les différents dropdowns
const restitutionTypes = [
  {
    label: "Situation détaillée des versements par poste",
    value: "detail_poste",
  },
  {
    label: "Situation synthèse des versements de tous les postes",
    value: "synthese_postes",
  },
  {
    label: "Situation des versements par nature et par poste",
    value: "nature_poste",
  },
  // {
  //   label: "Situation synthèse des versements par nature",
  //   value: "synthese_nature",
  // },
  {
    label: "Situation des versements par mode et par poste",
    value: "mode_poste",
  },
  // {
  //   label: "Situation synthèse des versements par mode",
  //   value: "synthese_mode",
  // },
];

const Restitution = () => {
  const toast = useRef<Toast>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [selectedRestitutionType, setSelectedRestitutionType] =
    useState<any>(null);
  const [filters, setFilters] = useState<FilterState>({
    startDate: new Date(),
    endDate: new Date(),
    posteId: null,
    natureIds: [],
    modeIds: [],
  });
  const [showPreview, setShowPreview] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [stations, setStations] = useState<Station[]>([]);
  const [paymentModes, setPaymentModes] = useState<PaymentMode[]>([]);
  const [paymentNatures, setPaymentNatures] = useState<PaymentNature[]>([]);
  const [restitutions, setRestitutions] = useState<StationPayment[]>([]);

  const fetchStations = async () => {
    try {
      const data = await findAllStations();
      setStations(data);
    } catch (error) {
      console.error("Erreur lors du chargement des postes:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les postes",
        life: 3000,
      });
    }
  };

  const loadPaymentModes = async () => {
    try {
      const data = await findAllPaymentModes();
      setPaymentModes(data);
    } catch (error) {
      console.error("Erreur lors du chargement des modes de versement:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les modes de versement",
      });
    }
  };

  const loadPaymentNatures = async () => {
    try {
      const data = await findAllPaymentNatures();
      setPaymentNatures(data);
    } catch (error) {
      console.error(
        "Erreur lors du chargement des natures de versement:",
        error
      );
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les natures de versement",
      });
    }
  };

  const fetchRestitutions = async () => {
    try {
      const data = await getRestitutions({
        postId: filters.posteId ?? undefined,
        startDate: filters.startDate?.toISOString()!,
        endDate: filters.endDate?.toISOString()!,
        natureIds: filters.natureIds.length > 0 ? filters.natureIds : undefined,
        modeIds: filters.modeIds.length > 0 ? filters.modeIds : undefined,
      });
      setRestitutions(data);
    } catch (error) {
      console.error("Erreur lors du chargement des versements:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les versements",
        life: 3000,
      });
    }
  };

  // Fonction pour gérer le changement de type de restitution
  const handleRestitutionTypeChange = (e: any) => {
    setSelectedRestitutionType(e.value);
    // Réinitialiser les filtres
    setFilters({
      startDate: null,
      endDate: null,
      posteId: null,
      natureIds: [],
      modeIds: [],
    });
  };

  // Fonction pour générer la restitution
  const generateRestitution = async () => {
    if (!selectedRestitutionType) {
      if (toast.current) {
        toast.current.show({
          severity: "error",
          summary: "Erreur",
          detail: "Veuillez sélectionner un type de restitution",
          life: 3000,
        });
      }
      return;
    }

    if (!filters.startDate || !filters.endDate) {
      if (toast.current) {
        toast.current.show({
          severity: "error",
          summary: "Erreur",
          detail: "Veuillez sélectionner une période",
          life: 3000,
        });
      }
      return;
    }

    setLoading(true);
    setRestitutions([]);
    setShowPreview(false);

    if (
      selectedRestitutionType === "detail_poste" ||
      selectedRestitutionType === "synthese_postes" ||
      selectedRestitutionType === "nature_poste" ||
      selectedRestitutionType === "mode_poste"
    ) {
      await fetchRestitutions();
    }

    setLoading(false);
    setShowPreview(true);
  };

  useEffect(() => {
    fetchStations();
    loadPaymentModes();
    loadPaymentNatures();
  }, []);

  // Fonction pour déterminer quels filtres afficher en fonction du type de restitution
  const renderFilters = () => {
    if (!selectedRestitutionType) return null;

    return (
      <div className="Restitution-filters">
        <div className="Restitution-filters-dates">
          <Calendar
            value={filters.startDate}
            onChange={(e) =>
              setFilters({ ...filters, startDate: e.value as Date })
            }
            placeholder="Date début"
            showIcon
            dateFormat="dd/mm/yy"
          />
          <Calendar
            value={filters.endDate}
            onChange={(e) =>
              setFilters({ ...filters, endDate: e.value as Date })
            }
            placeholder="Date fin"
            showIcon
            dateFormat="dd/mm/yy"
          />
        </div>

        {/* Afficher le filtre poste pour les restitutions par poste */}
        {["detail_poste", "nature_poste", "mode_poste"].includes(
          selectedRestitutionType
        ) && (
          <Dropdown
            value={filters.posteId}
            options={[
              { label: "Tous", value: null },
              ...stations.map((station) => ({
                label: `${station.code} (${station.name})`,
                value: station.id,
              })),
            ]}
            onChange={(e) => {
              // Lorsqu'on sélectione Tous, on met null
              if (typeof e.value === "number") {
                setFilters({ ...filters, posteId: e.value });
              } else {
                setFilters({ ...filters, posteId: null });
              }
            }}
            placeholder="Sélectionner un poste"
            className="Restitution-filters-dropdown"
          />
        )}

        {/* Afficher le filtre nature pour les restitutions par nature */}
        {[
          // "synthese_nature",
          "nature_poste",
        ].includes(selectedRestitutionType) && (
          <MultiSelect
            value={filters.natureIds}
            options={paymentNatures.map((nature) => ({
              label: `${nature.code} - ${nature.name}`,
              value: nature.id,
            }))}
            onChange={(e) => setFilters({ ...filters, natureIds: e.value })}
            placeholder="Sélectionner une ou plusieurs natures"
            className="Restitution-filters-dropdown"
            display="chip"
            filter
            showClear
            maxSelectedLabels={8}
            selectedItemsLabel="{0} natures sélectionnées"
          />
        )}

        {/* Afficher le filtre mode pour les restitutions par mode */}
        {["mode_poste"].includes(selectedRestitutionType) && (
          <MultiSelect
            value={filters.modeIds}
            options={paymentModes.map((mode) => ({
              label: mode.name,
              value: mode.id,
            }))}
            onChange={(e) => {
              setFilters({ ...filters, modeIds: e.value });
            }}
            placeholder="Sélectionner un mode"
            className="Restitution-filters-dropdown"
            display="chip"
            filter
            showClear
            maxSelectedLabels={8}
            selectedItemsLabel="{0} modes sélectionnés"
          />
        )}

        <Button
          label={loading ? "Veuillez patienter..." : "Générer"}
          icon="pi pi-chart-bar"
          onClick={generateRestitution}
          loading={loading}
          className="Restitution-filters-button"
        />
      </div>
    );
  };

  // Fonction pour formater les montants
  const formatAmount = (amount: number) => {
    return `${amount.toLocaleString("fr-FR")} FCFA`;
  };

  // Template pour afficher les informations de la station
  const stationTemplate = (payment: any) => {
    return (
      <div className="Restitution-station">
        <span className="Restitution-station-code">{payment.station.code}</span>
        {/* <span className="Restitution-station-name">{payment.station.name}</span> */}
      </div>
    );
  };

  // Template pour afficher les natures de versement
  const naturesTemplate = (payment: StationPayment) => {
    const displayNatures = payment.natures;

    const getPeriodLabel = (period: string) => {
      // Utiliser une assertion de type pour garantir que period est bien une PeriodType
      const typedPeriod = period as PaymentNaturePeriod;

      switch (typedPeriod) {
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
      <div className="Restitution-natures">
        {displayNatures.map((nature: any, index: number) => (
          <div key={index} className="Restitution-natures-item">
            <span className="AccountNumberTag">{nature.accountNumber}</span>
            <span className="Restitution-natures-type">{nature.code}</span>
            <b className="Restitution-natures-period">
              {getPeriodLabel(nature.period)}
            </b>
            <span className="Restitution-natures-amount">
              {formatAmount(nature.amount)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // Template pour afficher le montant total
  const totalAmountTemplate = (payment: any) => {
    return (
      <span className="Restitution-total-amount">
        {formatAmount(payment.totalAmount)}
      </span>
    );
  };

  // Fonction pour rendre les colonnes de la table en fonction du type de restitution
  const renderDatatable = () => {
    const datatableOptions: DataTableProps<StationPayment[]> = {
      value: getRestitutionData(),
      paginator: true,
      rows: 10,
      className: "Restitution-table",
      emptyMessage: "Aucune donnée disponible",
      footer: (
        <div className="Restitution-detail-total">
          <span>Total</span>
          <span>{getTotalAmount()}</span>
        </div>
      ),
    };

    switch (selectedRestitutionType) {
      case "detail_poste":
        return (
          <DataTable {...datatableOptions}>
            <Column field="date" body={dateTemplate} header="Date" sortable />
            <Column field="id" header="Reference" sortable />
            <Column field="natures" header="Natures" body={naturesTemplate} />
            <Column
              field="totalAmount"
              header="Montant Total"
              body={totalAmountTemplate}
              sortable
            />
            <Column field="mode" header="Mode" sortable />
          </DataTable>
        );
      case "synthese_postes":
        return (
          <DataTable {...datatableOptions}>
            <Column body={stationTemplate} header="Poste" sortable />
            <Column field="date" body={dateTemplate} header="Date" sortable />
            <Column field="id" header="Reference" sortable />
            <Column field="natures" header="Natures" body={naturesTemplate} />
            <Column
              field="totalAmount"
              header="Montant Total"
              body={totalAmountTemplate}
              sortable
            />
            <Column field="mode" header="Mode" sortable />
          </DataTable>
        );
      case "nature_poste":
        return (
          <DataTable {...datatableOptions}>
            {typeof filters.posteId !== "number" && (
              <Column body={stationTemplate} header="Poste" sortable />
            )}
            <Column field="date" body={dateTemplate} header="Date" sortable />
            <Column field="id" header="Reference" sortable />
            <Column field="natures" header="Natures" body={naturesTemplate} />
            <Column
              field="totalAmount"
              header="Montant Total"
              body={totalAmountTemplate}
              sortable
            />
            <Column field="mode" header="Mode" sortable />
          </DataTable>
        );
      // case "synthese_nature":
      //   return (
      //     <DataTable {...datatableOptions}>
      //       <Column field="nature" header="Nature" sortable />
      //       <Column field="montant_total" header="Montant Total" sortable />
      //       <Column
      //         field="nb_versements"
      //         header="Nombre de Versements"
      //         sortable
      //       />
      //     </DataTable>
      //   );
      case "mode_poste":
        return (
          <DataTable {...datatableOptions}>
            {typeof filters.posteId !== "number" && (
              <Column body={stationTemplate} header="Poste" sortable />
            )}
            <Column field="date" body={dateTemplate} header="Date" sortable />
            <Column field="id" header="Reference" sortable />
            <Column field="natures" header="Natures" body={naturesTemplate} />
            <Column
              field="totalAmount"
              header="Montant Total"
              body={totalAmountTemplate}
              sortable
            />
            <Column field="mode" header="Mode" sortable />
          </DataTable>
        );
      // case "synthese_mode":
      //   return (
      //     <DataTable {...datatableOptions}>
      //       <Column field="mode" header="Mode" sortable />
      //       <Column field="montant_total" header="Montant Total" sortable />
      //       <Column
      //         field="nb_versements"
      //         header="Nombre de Versements"
      //         sortable
      //       />
      //     </DataTable>
      //   );
      default:
        return null;
    }
  };

  const dateTemplate = (payment: StationPayment) => {
    return new Date(payment.date).toLocaleDateString("fr-FR");
  };

  // Fonction pour obtenir les données en fonction du type de restitution
  const getRestitutionData = () => {
    if (!selectedRestitutionType) return [];

    if (
      selectedRestitutionType === "detail_poste" ||
      selectedRestitutionType === "synthese_postes" ||
      selectedRestitutionType === "nature_poste" ||
      selectedRestitutionType === "mode_poste"
    ) {
      return restitutions;
    }
    return [];
  };

  // Fonction pour obtenir le titre de la restitution
  const getRestitutionTitle = () => {
    if (!selectedRestitutionType) return "";
    const selectedType = restitutionTypes.find(
      (type) => type.value === selectedRestitutionType
    );
    return selectedType ? selectedType.label : "";
  };

  const getTotalAmount = () => {
    // Calculer le montant total des versements & formater en FCFA (ex: 1000000 -> 1 000 000 FCFA)
    const total = restitutions.reduce((total, payment) => {
      return total + payment.totalAmount;
    }, 0);
    return formatAmount(total);
  };

  const generatePDFName = () => {
    const name = `${getRestitutionTitle().toLowerCase().replace(" ", "_")}_${
      filters.posteId
        ? stations.find((p) => p.id === filters.posteId)?.name.replace(" ", "_")
        : "all"
    }_${filters.startDate?.toISOString().split("T")[0]}-${
      filters.endDate?.toISOString().split("T")[0]
    }`;
    return name;
  };

  // Configuration pour l'export PDF
  const { toPDF, targetRef } = usePDF({
    filename: generatePDFName(),
    resolution: Resolution.HIGH,
    page: {
      margin: Margin.MEDIUM,
      format: "a4",
      orientation: "landscape",
    },
    canvas: {
      mimeType: "image/jpeg",
      qualityRatio: 0.95,
    },
    method: "save",
  });

  // Fonction pour gérer l'export PDF
  const handleExportPDF = () => {
    if (targetRef.current) {
      toast.current?.show({
        severity: "info",
        summary: "Génération du PDF",
        detail: "Le PDF est en cours de génération...",
        life: 3000,
      });

      // Utiliser setTimeout pour permettre à l'alerte de s'afficher avant de générer le PDF
      setTimeout(() => {
        toPDF();
      }, 500);
    }
  };

  return (
    <div className="Restitution">
      <PrimereactClientConfig />
      <Toast ref={toast} />

      <Card className="Restitution-card">
        <div className="Restitution-header">
          <h2>Restitutions des Versements</h2>
          <p>Sélectionnez le type de restitution et configurez les filtres</p>
        </div>

        <Dropdown
          placeholder="Sélectionner un type de restitution"
          id="restitution-type"
          value={selectedRestitutionType}
          options={restitutionTypes}
          onChange={handleRestitutionTypeChange}
          className="Restitution-type-dropdown"
        />

        {renderFilters()}

        {showPreview && (
          <Card className="Restitution-results">
            <div className="Restitution-results-header">
              <div className="Restitution-results-header-left">
                <h3>{getRestitutionTitle()}</h3>
                <p>
                  Période:{" "}
                  <b>{filters.startDate?.toLocaleDateString("fr-FR")}</b> -{" "}
                  <b>{filters.endDate?.toLocaleDateString("fr-FR")}</b>
                </p>
                {["detail_poste", "nature_poste"].includes(
                  selectedRestitutionType
                ) &&
                  filters.posteId && (
                    <p className="Restitution-results-poste">
                      Nom du poste comptable:{" "}
                      {stations.find((p) => p.id === filters.posteId)?.name}
                    </p>
                  )}
                {["detail_poste", "synthese_postes", "nature_poste"].includes(
                  selectedRestitutionType
                ) && (
                  <p className="Restitution-results-count">
                    Nombre de versements trouvés:{" "}
                    <span>{getRestitutionData().length}</span>
                  </p>
                )}
              </div>
              {activeIndex === 1 && (
                <div className="Restitution-results-header-right">
                  <Button
                    icon="pi pi-file-pdf"
                    label="Exporter en PDF"
                    onClick={handleExportPDF}
                  className="p-button-secondary"
                  disabled={getRestitutionData().length === 0}
                />
              </div>
            )}
            </div>

            <TabView
              activeIndex={activeIndex}
              onTabChange={(e) => setActiveIndex(e.index)}
            >
              <TabPanel header="Aperçu">
                <div className="Restitution-detail-poste">
                  <div className="Restitution-detail-header">
                    <div className="Restitution-detail-info">
                      <div>
                        <span>Mode: </span>
                        <span>
                          {filters.modeIds.length > 0
                            ? paymentModes.find(
                                (m) => m.id === filters.modeIds[0]
                              )?.name
                            : "Tous"}
                        </span>
                      </div>
                    </div>

                    <div className="Restitution-detail-poste-info">
                      {stations.find((p) => p.id === filters.posteId)?.name && (
                        <p>
                          Nom du poste comptable:{" "}
                          {stations.find((p) => p.id === filters.posteId)?.name}
                        </p>
                      )}
                      <p>Nombre de versements: {getRestitutionData().length}</p>
                    </div>
                  </div>

                  <h4 className="Restitution-detail-title">Éléments</h4>

                  {renderDatatable()}
                </div>
              </TabPanel>
              <TabPanel header="Aperçu PDF">
                <div className="Restitution-pdf-preview" ref={targetRef}>
                  <div className="Restitution-pdf-header">
                    <div className="Restitution-pdf-header-left">
                      <div className="Restitution-pdf-logo-container">
                        {/* Logo officiel du Bénin */}
                        <img
                          src={getAssetPath("logo-mef.jpg")}
                          alt="Logo Bénin"
                          className="Restitution-pdf-logo"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = "none";
                            const placeholder = document.createElement("div");
                            placeholder.className =
                              "Restitution-pdf-logo-placeholder";
                            placeholder.textContent = "Logo Bénin";
                            target.parentNode?.appendChild(placeholder);
                          }}
                        />
                      </div>
                    </div>
                    <div className="Restitution-pdf-header-center">
                      <div className="Restitution-pdf-logo-container">
                        {/* Logo ISO */}
                        <img
                          src={getAssetPath("cert-icon.png")}
                          alt="Logo ISO"
                          className="Restitution-pdf-logoIso"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = "none";
                            const placeholder = document.createElement("div");
                            placeholder.className =
                              "Restitution-pdf-logo-placeholder";
                            placeholder.textContent = "ISO 9001";
                            target.parentNode?.appendChild(placeholder);
                          }}
                        />
                      </div>
                    </div>
                    <div className="Restitution-pdf-header-right">
                      <div className="Restitution-pdf-logo-container">
                        {/* Logo du Trésor */}
                        <img
                          src={getAssetPath("logo-dgtcp.jpg")}
                          alt="Logo Trésor"
                          className="Restitution-pdf-logo"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = "none";
                            const placeholder = document.createElement("div");
                            placeholder.className =
                              "Restitution-pdf-logo-placeholder";
                            placeholder.textContent = "Logo Trésor";
                            target.parentNode?.appendChild(placeholder);
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="Restitution-pdf-content">
                    <h2>{getRestitutionTitle()}</h2>
                    <p className="Restitution-pdf-period">
                      Période du{" "}
                      <b>{filters.startDate?.toLocaleDateString("fr-FR")}</b> au{" "}
                      <b>{filters.endDate?.toLocaleDateString("fr-FR")}</b>
                    </p>

                    {[
                      "detail_poste",
                      "synthese_postes",
                      "nature_poste",
                      "mode_poste",
                    ].includes(selectedRestitutionType) && (
                      <div className="Restitution-pdf-detail-poste">
                        <div className="Restitution-pdf-detail-header">
                          <div className="Restitution-pdf-detail-info">
                            {/* <div>
                              <span>Date: </span>
                              <span>
                                {filters.startDate?.toLocaleDateString("fr-FR")}
                              </span>
                            </div> */}
                            {selectedRestitutionType === "mode_poste" && (
                              <div>
                                <span>Mode: </span>
                                <span>
                                  {filters.modeIds.length > 0
                                    ? filters.modeIds
                                        .map(
                                          (modeId) =>
                                            paymentModes.find(
                                              (m) => m.id === modeId
                                            )?.name
                                        )
                                        .join(", ")
                                    : "Tous"}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="Restitution-pdf-detail-poste-info">
                            {stations.find((p) => p.id === filters.posteId)
                              ?.name && (
                              <p>
                                Nom du poste comptable:{" "}
                                {
                                  stations.find((p) => p.id === filters.posteId)
                                    ?.name
                                }
                              </p>
                            )}
                            <p>
                              Nombre de versements:{" "}
                              {getRestitutionData().length}
                            </p>
                          </div>
                        </div>

                        <h4 className="Restitution-pdf-detail-title">
                          Détail des versements
                        </h4>

                        <table className="Restitution-pdf-table">
                          <thead>
                            <tr>
                              {[
                                // "detail_poste",
                                "synthese_postes",
                                "nature_poste",
                                "mode_poste",
                              ].includes(selectedRestitutionType) && (
                                <th>Poste</th>
                              )}
                              <th>Date</th>
                              <th>Référence</th>
                              <th>Natures</th>
                              <th>Montant Total</th>
                              <th>Mode</th>
                            </tr>
                          </thead>
                          <tfoot>
                            <tr>
                              <td colSpan={6} className="Restitution-pdf-table-footer">
                                <div className="Restitution-pdf-total">
                                  <span>Total:</span>
                                  <span>{getTotalAmount()}</span>
                                </div>
                              </td>
                            </tr>
                          </tfoot>
                          <tbody>
                            {getRestitutionData().map(
                              (payment: StationPayment) => (
                                <tr key={payment.id}>
                                  {[
                                    "synthese_postes",
                                    "nature_poste",
                                    "mode_poste",
                                  ].includes(selectedRestitutionType) && (
                                    <td>{payment.station.code}</td>
                                  )}
                                  <td>{dateTemplate(payment)}</td>
                                  <td className="Restitution-pdf-id">
                                    {payment.id}
                                  </td>
                                  <td>
                                    <div className="Restitution-pdf-natures">
                                      {payment.natures.map(
                                        (
                                          nature: {
                                            code: string;
                                            accountNumber: string;
                                            name: string;
                                            amount: number;
                                            period: PaymentNaturePeriod;
                                          },
                                          i: number
                                        ) => {
                                          // Créer un dictionnaire avec les types corrects
                                          const periodLabels: Record<
                                            PaymentNaturePeriod,
                                            string
                                          > = {
                                            previous: "Précédent",
                                            current: "Courant",
                                            prior: "Antérieur",
                                          };

                                          // Utiliser une assertion de type pour garantir que nature.period est bien une PeriodType
                                          // ou utiliser une valeur par défaut si ce n'est pas le cas
                                          const periodLabel =
                                            periodLabels[
                                              nature.period as PaymentNaturePeriod
                                            ] || "";

                                          return (
                                            <div
                                              key={i}
                                              className="Restitution-pdf-natures-item"
                                            >
                                              <span className="AccountNumberTag">
                                                {nature.accountNumber}
                                              </span>
                                              <span className="Restitution-pdf-natures-type">
                                                {nature.code}
                                              </span>
                                              <span className="Restitution-pdf-natures-period">
                                                {periodLabel}
                                              </span>
                                              <span className="Restitution-pdf-natures-amount">
                                                {formatAmount(nature.amount)}
                                              </span>
                                            </div>
                                          );
                                        }
                                      )}
                                    </div>
                                  </td>
                                  <td>{formatAmount(payment.totalAmount)}</td>
                                  <td>{payment.modeName}</td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>

                        <div className="Restitution-pdf-detail-total">
                          <span>Total</span>
                          <span>
                            {getRestitutionData()
                              .reduce(
                                (sum: number, payment: any) =>
                                  sum + payment.totalAmount,
                                0
                              )
                              .toLocaleString("fr-FR")}{" "}
                            F CFA
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="Restitution-pdf-footer">
                    <p>
                      Document généré le{" "}
                      {new Date().toLocaleDateString("fr-FR")} à{" "}
                      {new Date().toLocaleTimeString()}
                    </p>
                    <p>FiscalSync - Système de Gestion des Notes D'accord</p>
                  </div>
                </div>
              </TabPanel>
            </TabView>
          </Card>
        )}

        {loading && !showPreview && <Loader variant="compact" />}
      </Card>
    </div>
  );
};

export default Restitution;
