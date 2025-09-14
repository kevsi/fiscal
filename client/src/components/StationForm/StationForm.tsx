import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { useState, useEffect } from "react";
import "./StationForm.scss";
import { findAllDepartments } from "../../common/queries/departement.queries";
import { getCitiesByDepartment } from "../../common/queries/station.queries";

export interface StationFormData {
  name: string;
  code: string;
  description: string;
  departmentId: number;
  cityId: number;
  email: string;
  phone: string;
  address: string;
}

export interface StationFormProps {
  onSubmit: (data: StationFormData) => void;
  onCancel: () => void;
  loading?: boolean;
  initialData?: Partial<StationFormData>;
}

interface DepartmentOption {
  label: string;
  value: number;
}

interface CityOption {
  label: string;
  value: number;
}

export function StationForm({ onSubmit, onCancel, loading, initialData }: StationFormProps) {
  const [formData, setFormData] = useState<StationFormData>({
    name: initialData?.name || "",
    code: initialData?.code || "",
    description: initialData?.description || "",
    departmentId: initialData?.departmentId || 0,
    cityId: initialData?.cityId || 0,
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    address: initialData?.address || "",
  });

  const [errors, setErrors] = useState<Record<string, string | undefined>>({
    name: undefined,
    code: undefined,
    departmentId: undefined,
    cityId: undefined,
    email: undefined,
    phone: undefined,
    description: undefined,
    address: undefined,
  });

  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [cities, setCities] = useState<CityOption[]>([]);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  // Charger les départements au chargement du composant
  useEffect(() => {
    const fetchDepartments = async () => {
      setIsLoadingDepartments(true);
      try {
        const data = await findAllDepartments();
        setDepartments(
          data.map((dept) => ({
            label: dept.name,
            value: dept.id,
          }))
        );
      } catch (error) {
        console.error("Erreur lors du chargement des départements:", error);
      } finally {
        setIsLoadingDepartments(false);
      }
    };

    fetchDepartments();
  }, []);

  // Charger les villes lorsque le département change
  useEffect(() => {
    if (formData.departmentId) {
      const fetchCities = async () => {
        setIsLoadingCities(true);
        try {
          const data = await getCitiesByDepartment(formData.departmentId);
          setCities(
            data.map((city) => ({
              label: city.name,
              value: city.id,
            }))
          );
        } catch (error) {
          console.error("Erreur lors du chargement des villes:", error);
        } finally {
          setIsLoadingCities(false);
        }
      };

      fetchCities();
    } else {
      setCities([]);
    }
  }, [formData.departmentId]);

  // Si on a des données initiales et que les départements sont chargés, mettre à jour le formulaire
  useEffect(() => {
    if (initialData && departments.length > 0) {
      // Mettre à jour le formulaire avec les données initiales
      setFormData(prev => ({
        ...prev,
        departmentId: initialData.departmentId || 0,
        cityId: initialData.cityId || 0
      }));
    }
  }, [initialData, departments]);
  
  // Charger les villes lorsque le formulaire est initialisé avec un departmentId
  useEffect(() => {
    const loadInitialCities = async () => {
      if (initialData?.departmentId && initialData?.cityId && departments.length > 0) {
        setIsLoadingCities(true);
        try {
          const data = await getCitiesByDepartment(initialData.departmentId);
          setCities(
            data.map((city) => ({
              label: city.name,
              value: city.id,
            }))
          );
        } catch (error) {
          console.error("Erreur lors du chargement des villes initiales:", error);
        } finally {
          setIsLoadingCities(false);
        }
      }
    };
    
    loadInitialCities();
  }, [initialData?.departmentId, initialData?.cityId, departments.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string | undefined> = {};

    if (!formData.name) {
      newErrors.name = "Le nom du poste est requis";
    }

    if (!formData.code) {
      newErrors.code = "Le code d'appellation est requis";
    }

    if (!formData.departmentId) {
      newErrors.departmentId = "Le département est requis";
    }

    if (!formData.cityId) {
      newErrors.cityId = "La ville est requise";
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Format d'email invalide";
    }

    setErrors(newErrors);

    if (Object.values(newErrors).some(error => error !== undefined)) {
      return;
    }

    onSubmit(formData);
  };

  const handleFieldChange = (field: keyof StationFormData, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      
      // Reset city when department changes
      if (field === 'departmentId') {
        newData.cityId = 0;
      }
      
      return newData;
    });

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <form className="StationForm" onSubmit={handleSubmit}>
      <div className="StationForm-grid">
        <div className="StationForm-field">
          <label htmlFor="name">Nom du poste</label>
          <span className="p-float-label">
            <InputText
              id="name"
              value={formData.name}
              onChange={e => handleFieldChange('name', e.target.value)}
              className={errors.name ? "p-invalid" : ""}
            />
          </span>
          {errors.name && (
            <small className="p-error">{errors.name}</small>
          )}
        </div>

        <div className="StationForm-field">
          <label htmlFor="code">Code d'appellation</label>
          <span className="p-float-label">
            <InputText
              id="code"
              value={formData.code}
              onChange={e => handleFieldChange('code', e.target.value)}
              className={errors.code ? "p-invalid" : ""}
            />
          </span>
          {errors.code && (
            <small className="p-error">{errors.code}</small>
          )}
        </div>

        <div className="StationForm-field">
          <label htmlFor="departmentId">Département</label>
          <span className="p-float-label">
            <Dropdown
              id="departmentId"
              value={formData.departmentId}
              options={departments}
              onChange={e => handleFieldChange('departmentId', e.value)}
              className={errors.departmentId ? "p-invalid" : ""}
              placeholder="Sélectionner un département"
              loading={isLoadingDepartments}
            />
          </span>
          {errors.departmentId && (
            <small className="p-error">{errors.departmentId}</small>
          )}
        </div>

        <div className="StationForm-field">
          <label htmlFor="cityId">Ville</label>
          <span className="p-float-label">
            <Dropdown
              id="cityId"
              value={formData.cityId}
              options={cities}
              onChange={e => handleFieldChange('cityId', e.value)}
              className={errors.cityId ? "p-invalid" : ""}
              placeholder="Sélectionner une ville"
              disabled={!formData.departmentId}
              loading={isLoadingCities}
            />
          </span>
          {errors.cityId && (
            <small className="p-error">{errors.cityId}</small>
          )}
        </div>

        <div className="StationForm-field">
          <label htmlFor="email">Email</label>
          <span className="p-float-label">
            <InputText
              id="email"
              type="email"
              value={formData.email}
              onChange={e => handleFieldChange('email', e.target.value)}
              className={errors.email ? "p-invalid" : ""}
            />
          </span>
          {errors.email && (
            <small className="p-error">{errors.email}</small>
          )}
        </div>

        <div className="StationForm-field">
          <label htmlFor="phone">Téléphone</label>
          <span className="p-float-label">
            <InputText
              id="phone"
              value={formData.phone}
              onChange={e => handleFieldChange('phone', e.target.value)}
              className={errors.phone ? "p-invalid" : ""}
            />
          </span>
          {errors.phone && (
            <small className="p-error">{errors.phone}</small>
          )}
        </div>

        <div className="StationForm-field StationForm-field--full">
          <label htmlFor="description">Description</label>
          <InputTextarea
            id="description"
            value={formData.description}
            onChange={e => handleFieldChange('description', e.target.value)}
            rows={3}
            className={errors.description ? "p-invalid" : ""}
            autoResize
          />
          {errors.description && (
            <small className="p-error">{errors.description}</small>
          )}
        </div>

        <div className="StationForm-field StationForm-field--full">
          <label htmlFor="address">Adresse</label>
          <InputTextarea
            id="address"
            value={formData.address}
            onChange={e => handleFieldChange('address', e.target.value)}
            rows={2}
            className={errors.address ? "p-invalid" : ""}
            autoResize
          />
          {errors.address && (
            <small className="p-error">{errors.address}</small>
          )}
        </div>
      </div>

      <div className="StationForm-actions">
        <Button
          label="Annuler"
          severity="secondary"
          outlined
          type="button"
          onClick={onCancel}
        />
        <Button
          label="Enregistrer"
          type="submit"
          loading={loading}
        />
      </div>
    </form>
  );
}
