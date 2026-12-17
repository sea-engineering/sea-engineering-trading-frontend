/**
 * Configuration centralisée des URLs et de l'API
 */

// URL de base du backend (ex: http://localhost:8000 en dev, https://monsite.com en prod)
const rawBackendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';
export const BACKEND_URL = rawBackendUrl.replace(/\/+$/, '');

// URL de l'API (ex: http://localhost:8000/api)
const rawApiUrl = import.meta.env.VITE_API_URL || `${BACKEND_URL}/api`;
export const API_URL = rawApiUrl.replace(/\/+$/, '');

// URL de la page de connexion administrateur Laravel
export const ADMIN_LOGIN_URL = `${BACKEND_URL}/login`;

/**
 * Génère l'URL complète pour accéder à un fichier stocké dans Laravel storage
 * @param {string|null|undefined} path - Chemin relatif du fichier (ex: 'banners/image.jpg' ou '/storage/banners/image.jpg')
 * @returns {string} URL complète vers la ressource
 */
export const getStorageUrl = (path) => {
  if (!path) return '';

  // Si c'est déjà une URL absolue externe
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  // Nettoyer les slashes de début
  const cleanPath = path.replace(/^\/+/, '');

  // Si le chemin commence déjà par storage/
  if (cleanPath.startsWith('storage/')) {
    return `${BACKEND_URL}/${cleanPath}`;
  }

  return `${BACKEND_URL}/storage/${cleanPath}`;
};

/**
 * Normalise une URL de route pour éviter les redirections vers localhost en production.
 * - Convertit les URLs pointant vers localhost / 127.0.0.1 / le domaine courant en chemin relatif (/...)
 * - Assure un '/' initial pour les chemins relatifs
 * - Conserve les URLs externes (ex: https://autre-site.com) telles quelles
 * @param {string|null|undefined} url
 * @returns {string}
 */
export const normalizeRouteUrl = (url) => {
  if (!url || typeof url !== 'string') return '';

  const trimmed = url.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      const localHosts = ['localhost', '127.0.0.1', '::1', '0.0.0.0'];
      const isCurrentHost = typeof window !== 'undefined' && parsed.hostname === window.location.hostname;

      if (localHosts.includes(parsed.hostname) || isCurrentHost) {
        const path = parsed.pathname && parsed.pathname.startsWith('/')
          ? parsed.pathname
          : `/${parsed.pathname || ''}`;
        return `${path}${parsed.search}${parsed.hash}`;
      }

      return trimmed;
    } catch {
      return trimmed;
    }
  }

  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
};
