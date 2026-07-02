import { useState, useEffect, useMemo } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import QuestionCard from "./QuestionCard"

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const Questions = () => {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [tri, setTri] = useState('recent')
  const [recherche, setRecherche] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const tagFiltre = searchParams.get('tag') || ''

  const questionsMock = useMemo(() => [
    { id: 1, title: "Comment utiliser useEffect dans React ?", description: "Je débute avec React et je souhaite récupérer des données depuis une API.", auteur: "Aminata Ndiaye", votes: 5, answersCount: 2, tags: ["react", "javascript"], createdAt: new Date().toISOString() },
    { id: 2, title: "Pourquoi mon serveur Express retourne une erreur 404 ?", description: "J'ai créé une route GET /users mais je reçois une erreur 404.", auteur: "Mamadou Diallo", votes: 3, answersCount: 1, tags: ["nodejs", "express"], createdAt: new Date().toISOString() },
    { id: 3, title: "Comment connecter Spring Boot à MySQL ?", description: "Mon application Spring Boot ne parvient pas à se connecter à MySQL.", auteur: "Fatou Sow", votes: 7, answersCount: 4, tags: ["java", "mysql"], createdAt: new Date().toISOString() },
    { id: 4, title: "Différence entre let, const et var en JavaScript ?", description: "Je vois souvent ces trois mots-clés dans les exemples.", auteur: "Cheikh Ba", votes: 12, answersCount: 6, tags: ["javascript"], createdAt: new Date().toISOString() },
    { id: 5, title: "Comment créer une auth JWT avec Node.js ?", description: "Je développe une API avec Express et je veux sécuriser mes routes.", auteur: "Khadija Fall", votes: 9, answersCount: 3, tags: ["nodejs", "jwt"], createdAt: new Date().toISOString() },
  ], [])

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        // Construire les query params pour le backend
        const params = new URLSearchParams()
        if (recherche) params.append('search', recherche)
        if (tagFiltre) params.append('tag', tagFiltre)
        if (tri === 'sans_reponse') params.append('tri', 'sans_reponse')
        if (tri === 'votes') params.append('tri', 'votes')

        const res = await fetch(`${API_URL}/api/questions?${params.toString()}`)
        if (res.ok) {
          const data = await res.json()
          const liste = Array.isArray(data) ? data : (data.questions || [])
          setQuestions(liste.length > 0 ? liste : questionsMock)
        } else {
          setQuestions(questionsMock)
        }
      } catch {
        setQuestions(questionsMock)
      } finally {
        setLoading(false)
      }
    }
    fetchQuestions()
  }, [recherche, tagFiltre, tri])

  // Tags populaires extraits de toutes les questions
  const tousLesTags = useMemo(() => {
    const compteur = {}
    questions.forEach(q => (q.tags || []).forEach(tag => {
      compteur[tag] = (compteur[tag] || 0) + 1
    }))
    return Object.entries(compteur).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }, [questions])

  const supprimerFiltreTag = () => {
    setSearchParams({})
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 py-6 flex gap-6">

      {/* ── Contenu principal ── */}
      <div className="flex-1">

        {/* Barre recherche + tri */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            placeholder="🔍 Rechercher une question..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          />
          <select
            value={tri}
            onChange={(e) => setTri(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          >
            <option value="recent">Plus récentes</option>
            <option value="votes">Plus votées</option>
            <option value="sans_reponse">Sans réponse</option>
          </select>
        </div>

        {/* Filtre tag actif */}
        {tagFiltre && (
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm text-gray-600">Filtre :</span>
            <span className="bg-orange-100 text-orange-700 text-sm font-medium px-3 py-1 rounded-full flex items-center gap-2">
              {tagFiltre}
              <button onClick={supprimerFiltreTag} className="text-orange-500 hover:text-orange-800 font-bold">✕</button>
            </span>
          </div>
        )}

        <h1 className="text-2xl font-bold mb-4 text-gray-800">
          {questions.length} question{questions.length !== 1 ? 's' : ''}
          {tagFiltre && ` pour le tag "${tagFiltre}"`}
          {recherche && ` pour "${recherche}"`}
        </h1>

        {loading ? (
          <div className="text-center text-gray-400 py-10">Chargement des questions...</div>
        ) : questions.length === 0 ? (
          <div className="text-center text-gray-400 py-10">Aucune question trouvée.</div>
        ) : (
          <div className="space-y-4">
            {questions.map((question) => (
              <QuestionCard key={question._id || question.id} question={question} />
            ))}
          </div>
        )}
      </div>

      {/* ── Sidebar tags populaires ── */}
      <div className="hidden lg:block w-52 flex-shrink-0">
        <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm sticky top-4">
          <h3 className="font-bold text-gray-700 mb-3 text-sm">🏷️ Tags populaires</h3>
          <div className="flex flex-wrap gap-2">
            {tousLesTags.map(([tag, count]) => (
              <button
                key={tag}
                onClick={() => setSearchParams({ tag })}
                className={`text-xs px-2 py-1 rounded font-medium transition-colors ${
                  tagFiltre === tag
                    ? 'bg-orange-400 text-black'
                    : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                }`}
              >
                {tag} <span className="opacity-60">({count})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

    </div>
  )
}

export default Questions
