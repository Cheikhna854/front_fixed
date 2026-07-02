import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, UserPlus } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const Inscription = () => {
  const [prenom, setPrenom] = useState('')
  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!prenom || !nom || !email || !password || !confirm) return alert('Veuillez remplir tous les champs.')
    if (password !== confirm) return alert('Les mots de passe ne correspondent pas.')
    if (password.length < 6) return alert('Le mot de passe doit faire au moins 6 caractères.')
    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/api/auth/inscription`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prenom, nom, email, password })
      })
      const result = await response.json()
      if (response.ok) {
        alert('Compte créé avec succès !')
        navigate('/connexion')
      } else {
        alert(result.message || 'Erreur lors de l\'inscription.')
      }
    } catch {
      alert('Impossible de contacter le serveur.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-screen min-h-screen flex items-center justify-center bg-gray-50 py-10">
      <div className="w-full max-w-md p-8 bg-white rounded-xl shadow-md">
        <h1 className="text-center font-bold text-2xl mb-8 text-gray-800">Créer un compte</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            {[['Prénom', prenom, setPrenom], ['Nom', nom, setNom]].map(([label, val, set]) => (
              <div key={label} className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">{label}</label>
                <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500">
                  <User size={14} className="text-gray-400 mr-2 flex-shrink-0" />
                  <input type="text" placeholder={label} value={val} onChange={e => set(e.target.value)}
                    className="flex-1 outline-none text-sm bg-transparent" />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Email</label>
            <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500">
              <Mail size={14} className="text-gray-400 mr-2 flex-shrink-0" />
              <input type="email" placeholder="exemple@gmail.com" value={email}
                onChange={e => setEmail(e.target.value)}
                className="flex-1 outline-none text-sm bg-transparent" />
            </div>
          </div>

          {[['Mot de passe', password, setPassword, 'Minimum 6 caractères'], ['Confirmer', confirm, setConfirm, 'Répéter le mot de passe']].map(([label, val, set, ph]) => (
            <div key={label} className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">{label}</label>
              <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500">
                <Lock size={14} className="text-gray-400 mr-2 flex-shrink-0" />
                <input type="password" placeholder={ph} value={val} onChange={e => set(e.target.value)}
                  className="flex-1 outline-none text-sm bg-transparent" />
              </div>
            </div>
          ))}

          <button type="submit" disabled={loading}
            className="flex items-center justify-center gap-2 w-full bg-green-600 text-white mt-2 py-2.5 rounded-lg font-bold hover:bg-green-700 disabled:opacity-60 transition-colors">
            <UserPlus size={17} />
            {loading ? 'Inscription...' : 'Créer mon compte'}
          </button>

          <p className="text-sm text-center text-gray-500">
            Déjà un compte ?{' '}
            <Link to="/connexion" className="text-blue-600 font-bold hover:underline">Se connecter</Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default Inscription
