import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import {
  PaymentNature,
  findAllPaymentNatures,
  createPaymentNature,
  updatePaymentNature,
  deletePaymentNature,
} from "../../common/queries/payment-nature.queries";
import "./PaymentNatureSettings.scss";

interface PaymentNatureFormData {
  id?: number;
  code: string;
  accountNumber: string;
  name: string;
  description?: string;
}

export default function PaymentNatureSettings() {
  const [paymentNatures, setPaymentNatures] = useState<PaymentNature[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState<PaymentNatureFormData>({
    code: "",
    accountNumber: "",
    name: "",
    description: "",
  });
  const [isEdit, setIsEdit] = useState(false);
  const toast = useRef<Toast>(null);

  useEffect(() => {
    loadPaymentNatures();
  }, []);

  const loadPaymentNatures = async () => {
    try {
      setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  const actionTemplate = (paymentNature: PaymentNature) => (
    <div className="PaymentNatureSettings-actions">
      <Button
        icon="pi pi-pencil"
        rounded
        text
        severity="info"
        onClick={() => handleEdit(paymentNature)}
      />
      <Button
        icon="pi pi-trash"
        rounded
        text
        severity="danger"
        onClick={() => confirmDelete(paymentNature)}
      />
    </div>
  );

  const handleEdit = (paymentNature: PaymentNature) => {
    setFormData({
      id: paymentNature.id,
      code: paymentNature.code,
      accountNumber: paymentNature.accountNumber,
      name: paymentNature.name,
      description: paymentNature.description,
    });
    setIsEdit(true);
    setShowDialog(true);
  };

  const confirmDelete = (paymentNature: PaymentNature) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer la nature de versement "${paymentNature.name}" ?`,
      header: "Confirmation de suppression",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => handleDelete(paymentNature),
    });
  };

  const handleDelete = async (paymentNature: PaymentNature) => {
    try {
      await deletePaymentNature(paymentNature.id);
      toast.current?.show({
        severity: "success",
        summary: "Succès",
        detail: "Nature de versement supprimée avec succès",
      });
      await loadPaymentNatures();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de supprimer la nature de versement",
      });
    }
  };

  const handleSubmit = async () => {
    if (!formData.code.trim() || !formData.name.trim()) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Le code et le nom de la nature de versement sont requis",
      });
      return;
    }

    try {
      if (isEdit && formData.id) {
        await updatePaymentNature(formData.id, {
          code: formData.code,
          accountNumber: formData.accountNumber,
          name: formData.name,
          description: formData.description,
        });
        toast.current?.show({
          severity: "success",
          summary: "Succès",
          detail: "Nature de versement mise à jour avec succès",
        });
      } else {
        await createPaymentNature({
          code: formData.code,
          accountNumber: formData.accountNumber,
          name: formData.name,
          description: formData.description,
        });
        toast.current?.show({
          severity: "success",
          summary: "Succès",
          detail: "Nature de versement créée avec succès",
        });
      }
      setShowDialog(false);
      await loadPaymentNatures();
    } catch (error) {
      console.error("Erreur lors de l'enregistrement:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: isEdit
          ? "Impossible de mettre à jour la nature de versement"
          : "Impossible de créer la nature de versement",
      });
    }
  };

  return (
    <div className="PaymentNatureSettings">
      <Toast ref={toast} />
      <ConfirmDialog />

      <div className="PaymentNatureSettings-header">
        <h2>Natures de versement</h2>
        <Button
          label="Nouvelle nature"
          icon="pi pi-plus"
          severity="secondary"
          outlined
          onClick={() => {
            setFormData({
              code: "",
              accountNumber: "",
              name: "",
              description: "",
            });
            setIsEdit(false);
            setShowDialog(true);
          }}
        />
      </div>

      <DataTable
        value={paymentNatures}
        className="PaymentNatureSettings-table"
        rowHover
        emptyMessage="Aucune nature de versement"
        loading={loading}
        paginator
        rows={5}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="{first} à {last} sur {totalRecords} natures de versement"
      >
        <Column field="code" header="Code" sortable style={{ width: "15%" }} />
        <Column field="accountNumber" header="Compte" sortable style={{ width: "15%" }} />
        <Column field="name" header="Nom" sortable style={{ width: "35%" }} />
        <Column
          field="description"
          header="Description"
          sortable
          style={{ width: "35%" }}
        />
        <Column
          body={actionTemplate}
          style={{ width: "15%", textAlign: "center" }}
        />
      </DataTable>

      <Dialog
        header={
          isEdit
            ? "Modifier la nature de versement"
            : "Nouvelle nature de versement"
        }
        visible={showDialog}
        onHide={() => setShowDialog(false)}
        modal
        className="PaymentNatureSettings-dialog"
      >
        <div className="PaymentNatureSettings-form">
          <div className="PaymentNatureSettings-form-field">
            <label htmlFor="code">Code</label>
            <InputText
              id="code"
              value={formData.code}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, code: e.target.value }))
              }
              className="w-full"
              required
            />
          </div>

          <div className="PaymentNatureSettings-form-field">
            <label htmlFor="accountNumber">Compte</label>
            <InputText
              id="accountNumber"
              value={formData.accountNumber}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, accountNumber: e.target.value }))
              }
              className="w-full"
              required
            />
          </div>

          <div className="PaymentNatureSettings-form-field">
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

          <div className="PaymentNatureSettings-form-field">
            <label htmlFor="description">Description</label>
            <InputTextarea
              id="description"
              value={formData.description || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              rows={3}
              className="w-full"
            />
          </div>

          <div className="PaymentNatureSettings-form-actions">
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
