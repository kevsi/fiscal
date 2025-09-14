import { User } from '../queries/auth.queries';
import axiosInstance from '../utils/axios';
import { useAppStore } from '../stores/app.store';

/**
 * Nom du cookie de session utilisé par l'application
 * Utilisé pour identifier le cookie dans les requêtes
 */
export const SESSION_COOKIE_NAME = 'fiscal-sync.sid';

/**
 * Vérifie si l'utilisateur a un cookie de session valide
 * @returns {Promise<boolean>} True si l'utilisateur a un cookie de session valide
 */
export async function checkSessionCookie(): Promise<{ isAuthenticated: boolean; user?: User }> {
  try {
    // Electron utilise le même moteur de rendu que Chrome, donc les cookies sont accessibles
    // via document.cookie, mais nous utilisons axios pour faire une requête au serveur
    // qui vérifiera la validité du cookie de session
    const response = await axiosInstance.get('/auth/status');
    
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la vérification de la session:', error);
    return { isAuthenticated: false };
  }
}

/**
 * Initialise la session utilisateur en vérifiant le cookie de session
 * @returns {Promise<void>}
 */
export async function initializeUserSession(): Promise<void> {
  try {
    const { isAuthenticated, user } = await checkSessionCookie();
    
    if (isAuthenticated && user) {
      // Mettre à jour le store avec les informations de l'utilisateur
      const { setUserSession } = useAppStore.getState();
      setUserSession(user);
    }
  } catch (error) {
    console.error('Erreur lors de l\'initialisation de la session utilisateur:', error);
  }
}

/**
 * Déconnecte l'utilisateur en supprimant le cookie de session
 * @returns {Promise<void>}
 */
export async function logout(): Promise<void> {
  try {
    await axiosInstance.post('/auth/logout');
    
    // Nettoyer le store
    const { clearUserSession } = useAppStore.getState();
    clearUserSession();
  } catch (error) {
    console.error('Erreur lors de la déconnexion:', error);
  }
}