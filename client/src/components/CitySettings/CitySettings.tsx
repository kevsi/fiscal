import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { City, findAllCities, createCity, updateCity, deleteCity } from "../../common/queries/city.queries";
import { Department, findAllDepartments } from "../../common/queries/departement.queries";
import "./CitySettings.scss";

interface CityFormData {
  id?: number;
  name: string;
  departmentId: number;
}

export default function CitySettings() {
  const [cities, setCities] = useState<City[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingDepartments, setLoadingDepartments] = useState<boolean>(true);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState<CityFormData>({
    name: "",
    departmentId: 0,
  });
  const [isEdit, setIsEdit] = useState(false);
  const toast = useRef<Toast>(null);
  
  useEffect(() => {
    loadCities();
    loadDepartments();
  }, []);
  
  const loadCities = async () => {
    try {
      setLoading(true);
      const data = await findAllCities();
      setCities(data);
    } catch (error) {
      console.error("Erreur lors du chargement des villes:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les villes",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const loadDepartments = async () => {
    try {
      setLoadingDepartments(true);
      const data = await findAllDepartments();
      setDepartments(data);
    } catch (error) {
      console.error("Erreur lors du chargement des départements:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les départements",
      });
    } finally {
      setLoadingDepartments(false);
    }
  };

  const actionTemplate = (city: City) => (
    <div className="CitySettings-actions">
      <Button
        icon="pi pi-pencil"
        rounded
        text
        severity="info"
        onClick={() => handleEdit(city)}
      />
      <Button
        icon="pi pi-trash"
        rounded
        text
        severity="danger"
        onClick={() => confirmDelete(city)}
      />
    </div>
  );

  const handleEdit = (city: City) => {
    // Trouver le département correspondant
    const departmentId = departments.find(d => d.name === city.department)?.id || 0;
    
    setFormData({
      id: city.id,
      name: city.name,
      departmentId: departmentId,
    });
    setIsEdit(true);
    setShowDialog(true);
  };

  const confirmDelete = (city: City) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer la ville "${city.name}" ?`,
      header: "Confirmation de suppression",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => handleDelete(city),
    });
  };

  const handleDelete = async (city: City) => {
    try {
      await deleteCity(city.id);
      toast.current?.show({
        severity: "success",
        summary: "Succès",
        detail: "Ville supprimée avec succès",
      });
      await loadCities();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de supprimer la ville",
      });
    }
  };
  
  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Le nom de la ville est requis",
      });
      return;
    }
    
    if (!formData.departmentId) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Veuillez sélectionner un département",
      });
      return;
    }
    
    try {
      if (isEdit && formData.id) {
        await updateCity(formData.id, { 
          name: formData.name, 
          departmentId: formData.departmentId 
        });
        toast.current?.show({
          severity: "success",
          summary: "Succès",
          detail: "Ville mise à jour avec succès",
        });
      } else {
        await createCity({ 
          name: formData.name, 
          departmentId: formData.departmentId 
        });
        toast.current?.show({
          severity: "success",
          summary: "Succès",
          detail: "Ville créée avec succès",
        });
      }
      setShowDialog(false);
      await loadCities();
    } catch (error) {
      console.error("Erreur lors de l'enregistrement:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: isEdit ? "Impossible de mettre à jour la ville" : "Impossible de créer la ville",
      });
    }
  };

  return (
    <div className="CitySettings">
      <Toast ref={toast} />
      <ConfirmDialog />
      
      <div className="CitySettings-header">
        <h2>Villes / Communes</h2>
        <Button
          label="Nouvelle ville"
          icon="pi pi-plus"
          severity="secondary"
          outlined
          onClick={() => {
            setFormData({ name: "", departmentId: 0 });
            setIsEdit(false);
            setShowDialog(true);
          }}
        />
      </div>

      <DataTable
        value={cities}
        className="CitySettings-table"
        rowHover
        emptyMessage="Aucune ville"
        loading={loading}
        paginator
        rows={5}
        // rowsPerPageOptions={[3, 5, 8, 10, 12]}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="{first} à {last} sur {totalRecords} villes"
      >
        <Column
          field="name"
          header="Nom"
          sortable
          style={{ width: "45%" }}
        />
        <Column
          field="department"
          header="Département"
          sortable
          style={{ width: "40%" }}
        />
        <Column
          body={actionTemplate}
          style={{ width: "15%", textAlign: "center" }}
        />
      </DataTable>

      <Dialog
        header={isEdit ? "Modifier la ville" : "Nouvelle ville"}
        visible={showDialog}
        onHide={() => setShowDialog(false)}
        modal
        className="CitySettings-dialog"
      >
        <div className="CitySettings-form">
          <div className="CitySettings-form-field">
            <label htmlFor="department">Département</label>
            <Dropdown
              id="department"
              value={formData.departmentId}
              options={departments}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, departmentId: e.value }))
              }
              optionLabel="name"
              optionValue="id"
              placeholder="Sélectionner un département"
              className="w-full"
              required
              loading={loadingDepartments}
            />
          </div>

          <div className="CitySettings-form-field">
            <label htmlFor="name">Nom</label>
            <InputText
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              className="w-full"
              required
            />
          </div>

          <div className="CitySettings-form-actions">
            <Button
              label="Annuler"
              outlined
              onClick={() => setShowDialog(false)}
            />
            <Button
              label="Enregistrer"
              severity="info"
              onClick={handleSubmit}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
