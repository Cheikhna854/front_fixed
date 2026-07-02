import React, { useState, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { LogOut, PlusCircle, LogIn, UserPlus } from 'lucide-react'
import logo from "../assets/logoisep.jpg"

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const Navbar = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })

  useEffect(() => {
    setToken(localStorage.getItem('token'))
    try { setUser(JSON.parse(localStorage.getItem('user'))) } catch { setUser(null) }
  }, [location])

  const Deconnexion = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    navigate('/')
  }

  const photoUrl = user?.image ? `${API_URL}/uploads/${user.image}` : null
  const initiales = user ? `${user.prenom?.[0] || ''}${user.nom?.[0] || ''}`.toUpperCase() : '?'

  return (
    <div className='w-full h-[10vh] flex items-center justify-between px-10 py-2 bg-neutral-400'>
      <NavLink to="/">
        <img src={logo} alt="Logo" className="h-10 w-auto" />
      </NavLink>

      <div className="flex items-center gap-4">
        {token && (
          <button onClick={() => navigate('/ajouter_question')}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-1.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-sm">
            <PlusCircle size={16} />
            Poser une question
          </button>
        )}

        {token ? (
          <div className="flex items-center gap-3">
            <NavLink to="/profil" className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors">
              <div className="w-9 h-9 rounded-full overflow-hidden bg-blue-600 flex items-center justify-center flex-shrink-0 border-2 border-white">
                {photoUrl
                  ? <img src={photoUrl} alt="Photo profil" className="w-full h-full object-cover"
                      onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
                  : null
                }
                <span className={`text-white text-sm font-bold ${photoUrl ? 'hidden' : 'flex'}`}>{initiales}</span>
              </div>
              <span className="hidden sm:inline text-sm font-medium">{user?.prenom} {user?.nom}</span>
            </NavLink>

            <button onClick={Deconnexion}
              className="flex items-center gap-1.5 bg-red-600 text-white px-3 py-1.5 rounded-lg font-semibold hover:bg-red-700 transition-colors text-sm">
              <LogOut size={15} />
              Déconnexion
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <NavLink to="/connexion"
              className="flex items-center gap-1.5 bg-yellow-600 text-white px-4 py-1.5 rounded-lg font-semibold hover:bg-yellow-700 transition-colors text-sm">
              <LogIn size={15} />
              Connexion
            </NavLink>
            <NavLink to="/inscription"
              className="flex items-center gap-1.5 bg-green-600 text-white px-4 py-1.5 rounded-lg font-semibold hover:bg-green-700 transition-colors text-sm">
              <UserPlus size={15} />
              Inscription
            </NavLink>
          </div>
        )}
      </div>
    </div>
  )
}

export default Navbar
