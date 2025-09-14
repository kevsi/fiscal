import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Department, findAllDepartments, createDepartment, updateDepartment, deleteDepartment } from "../../common/queries/departement.queries";
import "./DepartmentSettings.scss";

interface DepartmentFormData {
  id?: number;
  name: string;
}

export default function DepartmentSettings() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState<DepartmentFormData>({ name: "" });
  const [isEdit, setIsEdit] = useState(false);
  const toast = useRef<Toast>(null);
  
  useEffect(() => {
    loadDepartments();
  }, []);
  
  const loadDepartments = async () => {
    try {
      setLoading(true);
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
      setLoading(false);
    }
  };

  const actionTemplate = (department: Department) => (
    <div className="DepartmentSettings-actions">
      <Button
        icon="pi pi-pencil"
        rounded
        text
        severity="info"
        onClick={() => handleEdit(department)}
      />
      <Button
        icon="pi pi-trash"
        rounded
        text
        severity="danger"
        onClick={() => confirmDelete(department)}
      />
    </div>
  );

  const handleEdit = (department: Department) => {
    setFormData({ id: department.id, name: department.name });
    setIsEdit(true);
    setShowDialog(true);
  };

  const confirmDelete = (department: Department) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer le département "${department.name}" ?`,
      header: "Confirmation de suppression",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => handleDelete(department),
    });
  };

  const handleDelete = async (department: Department) => {
    try {
      await deleteDepartment(department.id);
      toast.current?.show({
        severity: "success",
        summary: "Succès",
        detail: "Département supprimé avec succès",
      });
      await loadDepartments();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de supprimer le département",
      });
    }
  };
  
  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Le nom du département est requis",
      });
      return;
    }
    
    try {
      if (isEdit && formData.id) {
        await updateDepartment(formData.id, { name: formData.name });
        toast.current?.show({
          severity: "success",
          summary: "Succès",
          detail: "Département mis à jour avec succès",
        });
      } else {
        await createDepartment({ name: formData.name });
        toast.current?.show({
          severity: "success",
          summary: "Succès",
          detail: "Département créé avec succès",
        });
      }
      setShowDialog(false);
      await loadDepartments();
    } catch (error) {
      console.error("Erreur lors de l'enregistrement:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: isEdit ? "Impossible de mettre à jour le département" : "Impossible de créer le département",
      });
    }
  };

  return (
    <div className="DepartmentSettings">
      <Toast ref={toast} />
      <ConfirmDialog />
      
      <div className="DepartmentSettings-header">
        <h2>Départements</h2>
        <Button
          label="Nouveau département"
          icon="pi pi-plus"
          severity="secondary"
          outlined
          onClick={() => {
            setFormData({ name: "" });
            setIsEdit(false);
            setShowDialog(true);
          }}
        />
      </div>

      <DataTable
        value={departments}
        className="DepartmentSettings-table"
        rowHover
        emptyMessage="Aucun département"
        loading={loading}
        paginator
        rows={5}
        // rowsPerPageOptions={[3, 5, 8, 10, 12]}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="{first} à {last} sur {totalRecords} départements"
      >
        <Column
          field="name"
          header="Nom"
          sortable
          style={{ width: "85%" }}
        />
        <Column
          body={actionTemplate}
          style={{ width: "15%", textAlign: "center" }}
        />
      </DataTable>

      <Dialog
        header={isEdit ? "Modifier le département" : "Nouveau département"}
        visible={showDialog}
        onHide={() => setShowDialog(false)}
        modal
        className="DepartmentSettings-dialog"
      >
        <div className="DepartmentSettings-form">
          <div className="DepartmentSettings-form-field">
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

          <div className="DepartmentSettings-form-actions">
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
