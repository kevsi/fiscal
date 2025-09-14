import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { FileUpload } from "primereact/fileupload";
import { InputNumber } from "primereact/inputnumber";
import { useState, useEffect, useRef } from "react";
import "./PaymentForm.scss";
import { Station } from "../../common/queries/station.queries";
import {
  findAllPaymentModes,
  PaymentMode,
} from "../../common/queries/payment-mode.queries";
import { Toast } from "primereact/toast";
import {
  findAllPaymentNatures,
  PaymentNature,
} from "../../common/queries/payment-nature.queries";
import {
  createStationPayment,
  NaturePeriod,
  PaymentFormData,
} from "../../common/queries/station-payments.queries";

interface PaymentFormProps {
  stations: Station[];
  onSubmit: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export default function PaymentForm({
  stations,
  onCancel,
  onSubmit,
  loading,
}: PaymentFormProps) {
  const [formData, setFormData] = useState<PaymentFormData>({
    stationId: null,
    natures: [],
    paymentModeId: null,
    statementFile: null,
    receiptFile: null,
    date: null,
  });

  const [showNatureDialog, setShowNatureDialog] = useState(false);
  const [selectedNature, setSelectedNature] = useState<number | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [natureAmount, setNatureAmount] = useState<number | null>(null);
  const [errors, setErrors] = useState<Partial<PaymentFormData>>({});
  const [paymentModes, setPaymentModes] = useState<PaymentMode[]>([]);
  const [paymentNatures, setPaymentNatures] = useState<PaymentNature[]>([]);
  const toast = useRef<Toast>(null);
  const periods: NaturePeriod[] = [
    { value: "previous", label: "Précédent" },
    { value: "current", label: "Courant" },
    { value: "prior", label: "Antérieur" },
  ];
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalAmount = formData.natures.reduce(
    (sum, nature) => sum + nature.amount,
    0
  );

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

  const handleAddNature = () => {
    if (selectedNature && natureAmount && selectedPeriod) {
      setFormData((prev) => ({
        ...prev,
        natures: [
          ...prev.natures,
          {
            natureId: selectedNature,
            amount: natureAmount,
            period: selectedPeriod,
            type:
              paymentNatures.find((nature) => nature.id === selectedNature)
                ?.name ?? "",
          },
        ],
      }));
      setShowNatureDialog(false);
      setSelectedNature(null);
      setNatureAmount(null);
      setSelectedPeriod("");
    }
  };

  const handleRemoveNature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      natures: prev.natures.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log(formData);

    try {
      setIsSubmitting(true);
      await createStationPayment(formData);
      toast.current?.show({
        severity: "success",
        summary: "Succès",
        detail: "Versement enregistré avec succès",
      });
      onSubmit();
    } catch (error) {
      console.error("Erreur lors de l'enregistrement du versement:", error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible d'enregistrer le versement",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatAmount = (amount: number) => {
    return `${amount.toLocaleString("fr-FR")} F CFA`;
  };

  useEffect(() => {
    loadPaymentModes();
    loadPaymentNatures();
  }, []);

  return (
    <form className="PaymentForm" onSubmit={handleSubmit}>
      <div className="PaymentForm-grid">
        <div className="PaymentForm-field">
          <label htmlFor="station">Poste</label>
          <Dropdown
            id="station"
            value={formData.stationId}
            options={stations.map((station) => ({
              label: station.name,
              value: station.id,
            }))}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, stationId: e.value }))
            }
            placeholder="Sélectionner un poste"
            className={errors.stationId ? "p-invalid" : ""}
          />
        </div>

        <div className="PaymentForm-field">
          <label htmlFor="paymentMethod">Mode de versement</label>
          <Dropdown
            id="paymentMethod"
            value={formData.paymentModeId}
            options={paymentModes.map((mode) => ({
              label: mode.name,
              value: mode.id,
            }))}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, paymentModeId: e.value }))
            }
            placeholder="Sélectionner le mode"
            className={errors.paymentModeId ? "p-invalid" : ""}
          />
        </div>

        <div className="PaymentForm-field">
          <label>Date du versement</label>
          <Calendar
            value={formData.date}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, date: e.value as Date }))
            }
            locale="fr"
            dateFormat="dd/mm/yy"
            placeholder="Sélectionner la date"
            showIcon
          />
        </div>

        <div className="PaymentForm-field PaymentForm-field--full">
          <div className="PaymentForm-natures">
            <div className="PaymentForm-natures-header">
              <label>Natures du versement</label>
              <Button
                type="button"
                icon="pi pi-plus"
                onClick={() => setShowNatureDialog(true)}
                className="PaymentForm-natures-add"
                text
              />
            </div>
            <div className="PaymentForm-natures-list">
              {formData.natures.map((nature, index) => (
                <div key={index} className="PaymentForm-natures-chip">
                  <span>
                    {nature.type} - {formatAmount(nature.amount)}{" "}
                    <b>
                      ({periods.find((p) => p.value === nature.period)?.label})
                    </b>
                  </span>
                  <Button
                    icon="pi pi-times"
                    onClick={() => handleRemoveNature(index)}
                    text
                    className="PaymentForm-natures-chip-remove"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="PaymentForm-field PaymentForm-field--full">
          <label>État de versement</label>
          <FileUpload
            mode="basic"
            accept="application/pdf"
            maxFileSize={1000000}
            chooseLabel="Choisir le fichier"
            className="PaymentForm-upload"
            onSelect={(e) =>
              setFormData((prev) => ({
                ...prev,
                statementFile: e.files[0],
              }))
            }
          />
        </div>

        <div className="PaymentForm-field PaymentForm-field--full">
          <label>Quittance de versement</label>
          <FileUpload
            mode="basic"
            accept="application/pdf"
            maxFileSize={1000000}
            chooseLabel="Choisir le fichier"
            className="PaymentForm-upload"
            onSelect={(e) =>
              setFormData((prev) => ({
                ...prev,
                receiptFile: e.files[0],
              }))
            }
          />
        </div>

        <div className="PaymentForm-total">
          <span className="PaymentForm-total-label">Montant total</span>
          <span className="PaymentForm-total-amount">
            {formatAmount(totalAmount)}
          </span>
        </div>
      </div>

      <div className="PaymentForm-actions">
        <Button
          label="Annuler"
          type="button"
          severity="secondary"
          outlined
          onClick={onCancel}
        />
        <Button
          label="Enregistrer"
          type="submit"
          disabled={isSubmitting}
          loading={isSubmitting}
        />
      </div>

      <Dialog
        header="Ajouter une nature"
        visible={showNatureDialog}
        onHide={() => setShowNatureDialog(false)}
        className="PaymentForm-dialog"
        modal
        style={{ width: "400px" }}
      >
        <div className="PaymentForm-dialog-content">
          <div className="PaymentForm-field">
            <label>Nature</label>
            <Dropdown
              value={selectedNature}
              options={paymentNatures.map((nature) => ({
                label: nature.name,
                value: nature.id,
              }))}
              onChange={(e) => setSelectedNature(e.value as number)}
              placeholder="Sélectionner la nature"
              className="w-full"
            />
          </div>

          <div className="PaymentForm-field">
            <label>Periode</label>
            <Dropdown
              value={selectedPeriod}
              options={periods}
              onChange={(e) => setSelectedPeriod(e.value)}
              className="w-full"
            />
          </div>

          <div className="PaymentForm-field">
            <label>Montant</label>
            <InputNumber
              value={natureAmount}
              onValueChange={(e) => setNatureAmount(e.value ?? null)}
              suffix=" F CFA"
              placeholder="0 F CFA"
              minFractionDigits={0}
              maxFractionDigits={0}
            />
          </div>

          <div className="PaymentForm-dialog-actions">
            <Button
              label="Ajouter"
              onClick={handleAddNature}
              disabled={!selectedNature || !natureAmount || !selectedPeriod}
              className="PaymentForm-dialog-submit"
            />
          </div>
        </div>
      </Dialog>
    </form>
  );
}
