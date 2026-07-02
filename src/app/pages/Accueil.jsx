import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, User } from 'lucide-react'
import Questions from './../../composants/Questions'

const Accueil = () => {
  const token = localStorage.getItem("token")
  const user = (() => { try { return JSON.parse(localStorage.getItem('user')) } catch { return null } })()
  const navigate = useNavigate()

  const allerPoserQuestion = () => {
    token ? navigate('/ajouter_question') : navigate('/connexion')
  }

  return (
    <div className="w-full">

      {/* ── Hero de bienvenue ── */}
      <div className="bg-black text-white relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-14 flex flex-col items-center text-center gap-6">

          {token ? (
            <h1 className="text-3xl sm:text-4xl font-bold">
              Bon retour, <span className="text-orange-500">{user?.prenom} !</span> 👋
            </h1>
          ) : (
            <h1 className="text-3xl sm:text-4xl font-bold">
              Bienvenue sur <span className="text-orange-500">MiniStack</span>
            </h1>
          )}
          <p className="text-gray-300 max-w-md">
            La communauté où développeurs et étudiants posent leurs questions techniques, partagent leurs connaissances et progressent ensemble.
          </p>

          <div className="flex flex-wrap gap-3 justify-center">
            <button onClick={allerPoserQuestion}
              className="flex items-center gap-2 bg-orange-500 text-black px-6 py-2.5 rounded-lg font-bold hover:bg-orange-400 transition-colors">
              Poser une question
              <ArrowRight size={17} />
            </button>

            {token ? (
              <button onClick={() => navigate('/profil')}
                className="flex items-center gap-2 border border-orange-500 text-orange-500 px-6 py-2.5 rounded-lg font-semibold hover:bg-orange-500 hover:text-black transition-colors">
                <User size={17} />
                Voir mon profil
              </button>
            ) : (
              <button onClick={() => navigate('/inscription')}
                className="flex items-center gap-2 border border-orange-500 text-orange-500 px-6 py-2.5 rounded-lg font-semibold hover:bg-orange-500 hover:text-black transition-colors">
                Créer un compte
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Liste des questions ── */}
      <Questions />
    </div>
  )
}

export default Accueil
