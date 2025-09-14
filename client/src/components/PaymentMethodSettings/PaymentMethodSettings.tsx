import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { PaymentMode, findAllPaymentModes, createPaymentMode, updatePaymentMode, deletePaymentMode } from "../../common/queries/payment-mode.queries";
import "./PaymentMethodSettings.scss";

interface PaymentModeFormData {
  id?: number;
  name: string;
  description?: string;
}

export default function PaymentMethodSettings() {
  const [paymentModes, setPaymentModes] = useState<PaymentMode[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState<PaymentModeFormData>({ name: "", description: "" });
  const [isEdit, setIsEdit] = useState(false);
  const toast = useRef<Toast>(null);
  
  useEffect(() => {
    loadPaymentModes();
  }, []);
  
  const loadPaymentModes = async () => {
    try {
      setLoading(true);
      const data = await findAllPaymentModes();
      setPaymentModes(data);
    } catch (error) {
      console.error("Erreur lors du chargement des modes de versement:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de charger les modes de versement",
      });
    } finally {
      setLoading(false);
    }
  };

  const actionTemplate = (paymentMode: PaymentMode) => (
    <div className="PaymentMethodSettings-actions">
      <Button
        icon="pi pi-pencil"
        rounded
        text
        severity="info"
        onClick={() => handleEdit(paymentMode)}
      />
      <Button
        icon="pi pi-trash"
        rounded
        text
        severity="danger"
        onClick={() => confirmDelete(paymentMode)}
      />
    </div>
  );

  const handleEdit = (paymentMode: PaymentMode) => {
    setFormData({ id: paymentMode.id, name: paymentMode.name, description: paymentMode.description });
    setIsEdit(true);
    setShowDialog(true);
  };

  const confirmDelete = (paymentMode: PaymentMode) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer le mode de versement "${paymentMode.name}" ?`,
      header: "Confirmation de suppression",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => handleDelete(paymentMode),
    });
  };

  const handleDelete = async (paymentMode: PaymentMode) => {
    try {
      await deletePaymentMode(paymentMode.id);
      toast.current?.show({
        severity: "success",
        summary: "Succès",
        detail: "Mode de versement supprimé avec succès",
      });
      await loadPaymentModes();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de supprimer le mode de versement",
      });
    }
  };
  
  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Le nom du mode de versement est requis",
      });
      return;
    }
    
    try {
      if (isEdit && formData.id) {
        await updatePaymentMode(formData.id, { name: formData.name, description: formData.description });
        toast.current?.show({
          severity: "success",
          summary: "Succès",
          detail: "Mode de versement mis à jour avec succès",
        });
      } else {
        await createPaymentMode({ name: formData.name, description: formData.description });
        toast.current?.show({
          severity: "success",
          summary: "Succès",
          detail: "Mode de versement créé avec succès",
        });
      }
      setShowDialog(false);
      await loadPaymentModes();
    } catch (error) {
      console.error("Erreur lors de l'enregistrement:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: isEdit ? "Impossible de mettre à jour le mode de versement" : "Impossible de créer le mode de versement",
      });
    }
  };

  return (
    <div className="PaymentMethodSettings">
      <Toast ref={toast} />
      <ConfirmDialog />
      
      <div className="PaymentMethodSettings-header">
        <h2>Modes de versement</h2>
        <Button
          label="Nouveau mode"
          icon="pi pi-plus"
          severity="secondary"
          outlined
          onClick={() => {
            setFormData({ name: "", description: "" });
            setIsEdit(false);
            setShowDialog(true);
          }}
        />
      </div>

      <DataTable
        value={paymentModes}
        className="PaymentMethodSettings-table"
        rowHover
        emptyMessage="Aucun mode de versement"
        loading={loading}
        paginator
        rows={5}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="{first} à {last} sur {totalRecords} modes de versement"
      >
        <Column
          field="name"
          header="Nom"
          sortable
          style={{ width: "40%" }}
        />
        <Column
          field="description"
          header="Description"
          sortable
          style={{ width: "45%" }}
        />
        <Column
          body={actionTemplate}
          style={{ width: "15%", textAlign: "center" }}
        />
      </DataTable>

      <Dialog
        header={isEdit ? "Modifier le mode de versement" : "Nouveau mode de versement"}
        visible={showDialog}
        onHide={() => setShowDialog(false)}
        modal
        className="PaymentMethodSettings-dialog"
      >
        <div className="PaymentMethodSettings-form">
          <div className="PaymentMethodSettings-form-field">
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

          <div className="PaymentMethodSettings-form-field">
            <label htmlFor="description">Description</label>
            <InputTextarea
              id="description"
              value={formData.description || ""}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, description: e.target.value }))
              }
              rows={3}
              className="w-full"
            />
          </div>

          <div className="PaymentMethodSettings-form-actions">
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
