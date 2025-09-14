import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { Menu } from "primereact/menu";
import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import { StationForm, StationFormData } from "../../components/StationForm/StationForm";
import { createStation, deleteStation, findAllStations, findStationById, Station, StationDetail, updateStation } from "../../common/queries/station.queries";
import "./Stations.scss";



export default function Stations() {
  const [stations, setStations] = useState<Station[]>([]);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isLoadingStations, setIsLoadingStations] = useState(false);
  const menuRef = useRef<Menu>(null);
  const toastRef = useRef<Toast>(null);

  useEffect(() => {
    fetchStations();
  }, []);

  const fetchStations = async () => {
    setIsLoadingStations(true);
    try {
      const data = await findAllStations();
      setStations(data);
    } catch (error) {
      console.error("Erreur lors du chargement des postes:", error);
      toastRef.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les postes",
        life: 3000,
      });
    } finally {
      setIsLoadingStations(false);
    }
  };

  const actionItems = [
    {
      label: "Éditer",
      icon: "pi pi-pencil",
      command: () => handleEdit(selectedStation!)
    },
    {
      label: "Voir les versements",
      icon: "pi pi-money-bill",
      command: () => handleViewPayments(selectedStation!)
    },
    {
      separator: true
    },
    {
      label: "Supprimer",
      icon: "pi pi-trash",
      className: "text-red-600",
      command: () => handleDelete(selectedStation!)
    }
  ];

  const handleEdit = async (station: Station) => {
    setLoading(true);
    try {
      const stationDetail = await findStationById(station.id);
      setSelectedStation(stationDetail);
      setShowEditDialog(true);
    } catch (error) {
      console.error("Erreur lors de la récupération des détails du poste:", error);
      toastRef.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de récupérer les détails du poste",
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewPayments = (station: Station) => {
    console.log("View payments for station:", station);
    // Redirection vers la page des versements du poste
    // À implémenter ultérieurement
  };

  const handleDelete = (station: Station) => {
    setSelectedStation(station);
    setShowDeleteDialog(true);
  };

  const handleAddStation = async (data: StationFormData) => {
    setLoading(true);
    try {
      await createStation({
        name: data.name,
        code: data.code,
        cityId: data.cityId,
        email: data.email,
        phone: data.phone,
        description: data.description,
        address: data.address,
      });
      
      await fetchStations();
      setShowAddDialog(false);
      
      toastRef.current?.show({
        severity: "success",
        summary: "Succès",
        detail: "Poste créé avec succès",
        life: 3000,
      });
    } catch (error) {
      console.error("Erreur lors de la création du poste:", error);
      toastRef.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de créer le poste",
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleUpdateStation = async (data: StationFormData) => {
    if (!selectedStation) return;
    
    setLoading(true);
    try {
      await updateStation(selectedStation.id, {
        name: data.name,
        code: data.code,
        cityId: data.cityId,
        email: data.email,
        phone: data.phone,
        description: data.description,
        address: data.address,
      });
      
      await fetchStations();
      setShowEditDialog(false);
      
      toastRef.current?.show({
        severity: "success",
        summary: "Succès",
        detail: "Poste mis à jour avec succès",
        life: 3000,
      });
    } catch (error) {
      console.error("Erreur lors de la mise à jour du poste:", error);
      toastRef.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de mettre à jour le poste",
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };
  
  const confirmDeleteStation = async () => {
    if (!selectedStation) return;
    
    setLoading(true);
    try {
      await deleteStation(selectedStation.id);
      
      await fetchStations();
      setShowDeleteDialog(false);
      
      toastRef.current?.show({
        severity: "success",
        summary: "Succès",
        detail: "Poste supprimé avec succès",
        life: 3000,
      });
    } catch (error) {
      console.error("Erreur lors de la suppression du poste:", error);
      toastRef.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de supprimer le poste",
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const actionsTemplate = (station: Station) => (
    <div className="Stations-actions">
      <Button
        icon="pi pi-ellipsis-v"
        rounded
        text
        severity="secondary"
        onClick={(e) => {
          setSelectedStation(station);
          menuRef.current?.toggle(e);
        }}
      />
    </div>
  );

  const dateTemplate = (rowData: Station) => {
    if (!rowData.createdAt) return "--";
    const date = new Date(rowData.createdAt);
    return new Intl.DateTimeFormat("fr-FR").format(date);
  };

  const contactTemplate = (rowData: Station) => (
    <div className="Stations-contact">
      <span>{rowData.email}</span>
      <span>{rowData.phone}</span>
    </div>
  );

  return (
    <div className="Stations">
      <div className="Stations-header">
        <h1>Postes</h1>
        <Button 
          label="Nouveau poste" 
          icon="pi pi-plus"
          severity="secondary"
          className="Stations-header-button"
          onClick={() => setShowAddDialog(true)}
        />
      </div>

      <DataTable
        value={stations}
        paginator
        rows={10}
        rowsPerPageOptions={[10, 20, 50]}
        tableStyle={{ minWidth: "50rem" }}
        currentPageReportTemplate="{first} à {last} sur {totalRecords}"
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        loading={isLoadingStations}
        emptyMessage="Aucun poste trouvé"
      >
        <Column field="code" header="Code" sortable />
        <Column field="name" header="Nom" sortable />
        <Column field="department" header="Département" sortable />
        <Column field="city" header="Ville" sortable />
        <Column 
          field="createdAt" 
          header="Date de création" 
          sortable
          body={dateTemplate}
        />
        <Column 
          header="Contact" 
          body={contactTemplate}
        />
        <Column 
          body={actionsTemplate} 
          style={{ width: "5rem", textAlign: "center" }}
        />
      </DataTable>

      <Menu 
        ref={menuRef} 
        popup 
        model={actionItems}
        className="Stations-menu"
      />

      <Toast ref={toastRef} position="bottom-right" />

      <Dialog
        header="Nouveau poste"
        visible={showAddDialog}
        onHide={() => setShowAddDialog(false)}
        modal
        className="Stations-dialog"
        style={{ width: "50vw" }}
      >
        <StationForm
          onSubmit={handleAddStation}
          onCancel={() => setShowAddDialog(false)}
          loading={loading}
        />
      </Dialog>

      <Dialog
        header="Modifier le poste"
        visible={showEditDialog}
        onHide={() => setShowEditDialog(false)}
        modal
        className="Stations-dialog"
        style={{ width: "50vw" }}
      >
        {selectedStation && (
          <StationForm
            onSubmit={handleUpdateStation}
            onCancel={() => setShowEditDialog(false)}
            loading={loading}
            initialData={{
              name: selectedStation.name,
              code: selectedStation.code,
              description: selectedStation.description || "",
              departmentId: (selectedStation as StationDetail).departmentId || 0,
              cityId: (selectedStation as StationDetail).cityId || 0,
              email: selectedStation.email || "",
              phone: selectedStation.phone || "",
              address: selectedStation.address || "",
            }}
          />
        )}
      </Dialog>

      <Dialog
        header="Supprimer le poste"
        visible={showDeleteDialog}
        onHide={() => setShowDeleteDialog(false)}
        modal
        footer={
          <div className="Stations-dialog-footer">
            <Button
              label="Annuler"
              icon="pi pi-times"
              severity="secondary"
              outlined
              onClick={() => setShowDeleteDialog(false)}
            />
            <Button
              label="Supprimer"
              icon="pi pi-trash"
              severity="danger"
              onClick={confirmDeleteStation}
              loading={loading}
            />
          </div>
        }
      >
        <p>
          Êtes-vous sûr de vouloir supprimer le poste <strong>{selectedStation?.name}</strong> ?
          Cette action est irréversible.
        </p>
      </Dialog>
    </div>
  );
}