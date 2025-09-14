import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Toast } from "primereact/toast";
import { useState, useRef, useEffect } from "react";
import { Dropdown } from "primereact/dropdown";
import "./Users.scss";
import { FullUser, findAllUsers, createUser, updateUser, deleteUser } from "../../common/queries/user.queries";
import { useAppStore } from "../../common/stores/app.store";

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: "super-admin" | "admin" | "user";
}

export default function Users() {
  const { userSession } = useAppStore();
  const [users, setUsers] = useState<FullUser[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [showUserDialog, setShowUserDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<FullUser | null>(null);
  const [formData, setFormData] = useState<UserFormData>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "user"
  });
  const toast = useRef<Toast>(null);
  
  const roleOptions = [
    { label: 'Super Administrateur', value: 'super-admin' },
    { label: 'Administrateur', value: 'admin' },
    { label: 'Utilisateur', value: 'user' }
  ];
  
  useEffect(() => {
    loadUsers();
  }, []);
  
  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await findAllUsers();
      setUsers(data);
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
      toast.current?.show({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Impossible de charger les utilisateurs'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      role: "user"
    });
    setShowUserDialog(true);
  };

  const handleEditUser = (user: FullUser) => {
    setEditingUser(user);
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: "", // On ne récupère pas le mot de passe pour des raisons de sécurité
      role: user.role
    });
    setShowUserDialog(true);
  };

  const handleSubmit = async () => {
    // Validation simple
    if (!formData.firstName || !formData.lastName || !formData.email) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Les champs nom, prénom et email sont requis",
      });
      return;
    }
    
    if (!editingUser && !formData.password) {
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Le mot de passe est requis pour créer un utilisateur",
      });
      return;
    }

    try {
      if (editingUser) {
        // Mise à jour
        const updateData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          role: formData.role
        };
        
        // Ajouter le mot de passe uniquement s'il est fourni
        if (formData.password) {
          Object.assign(updateData, { password: formData.password });
        }
        
        await updateUser(editingUser.id, updateData);
        
        toast.current?.show({
          severity: "success",
          summary: "Succès",
          detail: "Utilisateur mis à jour",
        });
      } else {
        // Création
        await createUser({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          role: formData.role
        });
        
        toast.current?.show({
          severity: "success",
          summary: "Succès",
          detail: "Utilisateur créé",
        });
      }
      
      // Recharger la liste des utilisateurs
      await loadUsers();
      setShowUserDialog(false);
    } catch (error) {
      console.error('Erreur lors de l\'opération:', error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Une erreur est survenue lors de l'opération",
      });
    }
  };

  const handleDeleteUser = async (user: FullUser) => {
    // Vérifier si l'utilisateur est l'utilisateur courant
    if (userSession && user.id === userSession.id) {
      toast.current?.show({
        severity: "error",
        summary: "Action non autorisée",
        detail: "Vous ne pouvez pas supprimer votre propre compte",
      });
      return;
    }
    
    try {
      await deleteUser(user.id);
      toast.current?.show({
        severity: "success",
        summary: "Succès",
        detail: "Utilisateur supprimé avec succès",
      });
      await loadUsers();
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast.current?.show({
        severity: "error",
        summary: "Erreur",
        detail: "Impossible de supprimer l'utilisateur",
      });
    }
  };

  const actionTemplate = (user: FullUser) => {
    // Vérifier si l'utilisateur est l'utilisateur courant
    const isCurrentUser = userSession && user.id === userSession.id;
    
    return (
      <div className="Users-actions">
        <Button
          icon="pi pi-pencil"
          rounded
          text
          severity="info"
          onClick={() => handleEditUser(user)}
        />
        <Button
          icon="pi pi-trash"
          rounded
          text
          severity="danger"
          onClick={() => handleDeleteUser(user)}
          disabled={isCurrentUser}
          tooltip={isCurrentUser ? "Vous ne pouvez pas supprimer votre propre compte" : undefined}
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  return (
    <div className="Users">
      <Toast ref={toast} />

      <div className="Users-header">
        <h1>Utilisateurs</h1>
        <Button
          label="+ Nouvel utilisateur"
          severity="info"
          onClick={handleAddUser}
        />
      </div>

      <div className="Users-content">
        <DataTable
          value={users}
          className="Users-table"
          rowHover
          loading={loading}
          emptyMessage="Aucun utilisateur trouvé"
        >
          <Column
            field="lastName"
            header="Nom"
            sortable
            style={{ width: "25%" }}
          />
          <Column
            field="firstName"
            header="Prénom"
            sortable
            style={{ width: "25%" }}
          />
          <Column
            field="email"
            header="Email"
            sortable
            style={{ width: "35%" }}
          />
          <Column
            body={actionTemplate}
            style={{ width: "15%", textAlign: "center" }}
          />
        </DataTable>
      </div>

      <Dialog
        header={editingUser ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
        visible={showUserDialog}
        onHide={() => setShowUserDialog(false)}
        modal
        className="Users-dialog"
      >
        <div className="Users-form">
          <div className="Users-form-field">
            <label htmlFor="lastName">Nom</label>
            <InputText
              id="lastName"
              value={formData.lastName}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, lastName: e.target.value }))
              }
            />
          </div>

          <div className="Users-form-field">
            <label htmlFor="firstName">Prénom</label>
            <InputText
              id="firstName"
              value={formData.firstName}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, firstName: e.target.value }))
              }
            />
          </div>

          <div className="Users-form-field">
            <label htmlFor="email">Email</label>
            <InputText
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, email: e.target.value }))
              }
            />
          </div>

          <div className="Users-form-field">
            <label htmlFor="password">
              {editingUser ? "Nouveau mot de passe (laisser vide pour ne pas changer)" : "Mot de passe"}
            </label>
            <Password
              id="password"
              value={formData.password}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, password: e.target.value }))
              }
              feedback={!editingUser}
              toggleMask
            />
          </div>
          
          <div className="Users-form-field">
            <label htmlFor="role">Rôle</label>
            <Dropdown
              id="role"
              value={formData.role}
              options={roleOptions}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, role: e.value }))
              }
              placeholder="Sélectionner un rôle"
              className="w-full"
            />
          </div>

          <div className="Users-form-actions">
            <Button
              label="Annuler"
              outlined
              onClick={() => setShowUserDialog(false)}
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