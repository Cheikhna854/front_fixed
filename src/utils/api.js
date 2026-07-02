const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem('token')

  const isFormData = options.body instanceof FormData

  const headers = {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  }

  const response = await fetch(`${API_URL}${url}`, { ...options, headers })

  // Token expiré ou invalide → déconnexion automatique
  if (response.status === 401) {
    const data = await response.json().catch(() => ({}))
    if (data.expired || data.message?.toLowerCase().includes('expir') || data.message?.toLowerCase().includes('invalide')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      alert('Votre session a expiré. Veuillez vous reconnecter.')
      window.location.href = '/connexion'
      return null
    }
  }

  return response
}

export default API_URL
