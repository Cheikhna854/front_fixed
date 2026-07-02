import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, LogIn } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const Connexion = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const Laconnexion = async (e) => {
    e.preventDefault()
    if (!email || !password) return alert('Veuillez remplir tous les champs')
    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/api/auth/connexion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      })
      const result = await response.json()
      if (response.ok) {
        localStorage.setItem('token', result.token)
        localStorage.setItem('user', JSON.stringify(result.user))
        navigate('/')
      } else {
        alert(result.message || 'Identifiants incorrects')
      }
    } catch {
      alert('Impossible de contacter le serveur.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-xl shadow-md">
        <h1 className="text-center font-bold text-2xl mb-8 text-gray-800">Connexion</h1>

        <form onSubmit={Laconnexion} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Email</label>
            <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500">
              <Mail size={16} className="text-gray-400 mr-2 flex-shrink-0" />
              <input type="email" placeholder="exemple@gmail.com" value={email}
                onChange={e => setEmail(e.target.value)}
                className="flex-1 outline-none text-sm bg-transparent" />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Mot de passe</label>
            <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500">
              <Lock size={16} className="text-gray-400 mr-2 flex-shrink-0" />
              <input type="password" placeholder="Mot de passe" value={password}
                onChange={e => setPassword(e.target.value)}
                className="flex-1 outline-none text-sm bg-transparent" />
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white mt-4 py-2.5 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-60 transition-colors">
            <LogIn size={17} />
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>

          <p className="text-sm text-center text-gray-500">
            Pas de compte ?{' '}
            <Link to="/inscription" className="text-blue-600 font-bold hover:underline">S'inscrire</Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default Connexion
