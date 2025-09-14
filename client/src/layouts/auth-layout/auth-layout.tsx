import { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { useRef } from 'react';
import { login, setupSuperAdmin } from '../../common/queries/auth.queries';
import { useAppStore } from '../../common/stores/app.store';
import Loader from '../../common/components/loader/Loader';
import './auth-layout.scss';

interface AuthLayoutProps {
  mode: 'login' | 'setup'
}

export const AuthLayout = ({ mode }: AuthLayoutProps) => {
  // États pour les champs du formulaire
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [layoutMode, setLayoutMode] = useState<'login' | 'setup'>(mode);
  
  // Référence pour les messages toast
  const toast = useRef<Toast>(null);
  
  // Accès au store pour gérer la session utilisateur
  const setUserSession = useAppStore((state) => state.setUserSession);

  // Gestion de la soumission du formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (layoutMode === 'login') {
        // Connexion d'un utilisateur existant
        const response = await login({ email, password });
        setUserSession(response.user);
        window.location.reload();
        toast.current?.show({ 
          severity: 'success', 
          summary: 'Connexion réussie', 
          detail: 'Vous êtes maintenant connecté' 
        });
        
      } else if (layoutMode === 'setup') {
        // Configuration du super admin initial
        await setupSuperAdmin({ firstName, lastName, email, password });
        toast.current?.show({ 
          severity: 'success', 
          summary: 'Configuration réussie', 
          detail: 'Le compte super-admin a été créé avec succès. Vous pouvez maintenant vous connecter.' 
        });
        setLayoutMode('login');
        // Réinitialiser les champs après la configuration
        setFirstName('');
        setLastName('');
        setEmail('');
        setPassword('');
      }
    } catch (err: any) {
      console.error('Erreur:', err);
      setError(err.response?.data?.message || 'Une erreur est survenue');
      toast.current?.show({ 
        severity: 'error', 
        summary: 'Erreur', 
        detail: err.response?.data?.message || 'Une erreur est survenue' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="AuthLayout">
      <Toast ref={toast} />
      <div className="AuthLayout-container">
        <div className="AuthLayout-content">
          <h1 className="AuthLayout-title">
            <span>Fiscal</span>
            <span className="highlight">Sync</span>
          </h1>
          
          {layoutMode === 'setup' && (
            <div className="AuthLayout-setup-message">
              <i className="pi pi-info-circle"></i>
              <p>Configuration initiale de l'application. Veuillez créer un compte super-administrateur pour commencer.</p>
            </div>
          )}
          
          <form className="AuthLayout-form" onSubmit={handleSubmit}>
            {/* Champs supplémentaires pour le mode setup */}
            {layoutMode === 'setup' && (
              <>
                <div className="AuthLayout-form-field">
                  <label htmlFor="firstName">Prénom</label>
                  <div className="input-wrapper">
                    <i className="pi pi-user" />
                    <InputText
                      id="firstName"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                </div>
                
                <div className="AuthLayout-form-field">
                  <label htmlFor="lastName">Nom</label>
                  <div className="input-wrapper">
                    <i className="pi pi-user" />
                    <InputText
                      id="lastName"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </>
            )}
            
            {/* Champs communs aux deux modes */}
            <div className="AuthLayout-form-field">
              <label htmlFor="email">Adresse email</label>
              <div className="input-wrapper">
                <i className="pi pi-envelope" />
                <InputText
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="AuthLayout-form-field">
              <label htmlFor="password">Mot de passe</label>
              <div className="input-wrapper">
                <i className="pi pi-lock" />
                <Password
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  toggleMask
                  feedback={layoutMode === 'setup'} // Afficher l'indicateur de force du mot de passe uniquement en mode setup
                  required
                />
              </div>
            </div>

            {error && <div className="AuthLayout-form-error">{error}</div>}

            <Button 
              type="submit"
              label={layoutMode === 'login' ? 'Se connecter' : 'Créer le compte'}
              className="w-full"
              severity="secondary"
              outlined
              disabled={loading}
              icon={loading ? 'pi pi-spin pi-spinner' : ''}
            />
            
            {loading && (
              <div className="AuthLayout-form-loading">
                <Loader text={layoutMode === 'login' ? 'Connexion en cours...' : 'Création du compte...'} variant="compact" />
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
