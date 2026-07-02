import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { apiFetch } from '../../utils/api'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const Detail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const currentUser = (() => { try { return JSON.parse(localStorage.getItem('user')) } catch { return null } })()

  const [question, setQuestion] = useState(null)
  const [reponses, setReponses] = useState([])
  const [loading, setLoading] = useState(true)

  // Nouvelle réponse
  const [nouvelleReponse, setNouvelleReponse] = useState('')
  const [envoi, setEnvoi] = useState(false)

  // Modifier réponse
  const [editingAnswer, setEditingAnswer] = useState(null)
  const [editContent, setEditContent] = useState('')
  const [savingA, setSavingA] = useState(false)

  // Modifier question
  const [editingQuestion, setEditingQuestion] = useState(false)
  const [editQTitle, setEditQTitle] = useState('')
  const [editQDesc, setEditQDesc] = useState('')
  const [editQTags, setEditQTags] = useState('')
  const [savingQ, setSavingQ] = useState(false)

  // Commentaires
  const [commentaires, setCommentaires] = useState({}) // { answerId: [comments] }
  const [showComments, setShowComments] = useState({}) // { answerId: bool }
  const [newComment, setNewComment] = useState({}) // { answerId: text }
  const [editingComment, setEditingComment] = useState(null)
  const [editCommentText, setEditCommentText] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resQ = await fetch(`${API_URL}/api/questions/${id}`)
        const dataQ = await resQ.json()
        if (!resQ.ok) { alert('Question introuvable.'); return navigate('/') }
        setQuestion(dataQ)
        setEditQTitle(dataQ.title)
        setEditQDesc(dataQ.description)
        setEditQTags((dataQ.tags || []).join(', '))

        const resA = await fetch(`${API_URL}/api/answers/${id}`)
        if (resA.ok) {
          const dataA = await resA.json()
          setReponses(Array.isArray(dataA) ? dataA : [])
        }
      } catch (err) {
        console.error(err)
        alert('Erreur lors du chargement.')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id, navigate])

  // ── Voter question ──
  const voterQuestion = async (valeur) => {
    if (!token) { alert('Connectez-vous pour voter.'); return navigate('/connexion') }
    const res = await apiFetch(`/api/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ votes: (question.votes ?? 0) + valeur })
    })
    if (res?.ok) setQuestion(prev => ({ ...prev, votes: (prev.votes ?? 0) + valeur }))
  }

  // ── Voter réponse ──
  const voterReponse = async (answerId, type) => {
    if (!token) { alert('Connectez-vous pour voter.'); return navigate('/connexion') }
    const res = await apiFetch('/api/votes', {
      method: 'POST',
      body: JSON.stringify({ answerId, type })
    })
    if (res?.ok) {
      const resV = await fetch(`${API_URL}/api/votes/${answerId}`)
      if (resV.ok) {
        const vData = await resV.json()
        setReponses(prev => prev.map(r =>
          (r._id || r.id) === answerId ? { ...r, upVotes: vData.upVotes, downVotes: vData.downVotes } : r
        ))
      }
    }
  }

  // ── Soumettre réponse ──
  const soumettreReponse = async (e) => {
    e.preventDefault()
    if (!nouvelleReponse.trim()) return
    if (!token) { alert('Connectez-vous pour répondre.'); return navigate('/connexion') }
    try {
      setEnvoi(true)
      const res = await apiFetch('/api/answers', {
        method: 'POST',
        body: JSON.stringify({ content: nouvelleReponse.trim(), questionId: id })
      })
      if (!res) return
      const data = await res.json()
      if (res.ok) {
        setReponses(prev => [...prev, data])
        setNouvelleReponse('')
        setQuestion(prev => ({ ...prev, answersCount: (prev.answersCount ?? 0) + 1 }))
      } else alert(data.message || 'Erreur.')
    } finally { setEnvoi(false) }
  }

  // ── Modifier question ──
  const sauvegarderQuestion = async () => {
    setSavingQ(true)
    try {
      const res = await apiFetch(`/api/questions/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editQTitle.trim(),
          description: editQDesc.trim(),
          tags: editQTags.split(',').map(t => t.trim()).filter(Boolean)
        })
      })
      if (!res) return
      const data = await res.json()
      if (res.ok) { setQuestion(data); setEditingQuestion(false) }
      else alert(data.message || 'Erreur.')
    } finally { setSavingQ(false) }
  }

  // ── Supprimer question ──
  const supprimerQuestion = async () => {
    if (!window.confirm('Supprimer cette question définitivement ?')) return
    const res = await apiFetch(`/api/questions/${id}`, { method: 'DELETE' })
    if (res?.ok) { alert('Question supprimée.'); navigate('/') }
    else { const d = await res?.json(); alert(d?.message || 'Erreur.') }
  }

  // ── Modifier réponse ──
  const sauvegarderReponse = async (aId) => {
    setSavingA(true)
    try {
      const res = await apiFetch(`/api/answers/${aId}`, {
        method: 'PUT',
        body: JSON.stringify({ content: editContent.trim() })
      })
      if (!res) return
      const data = await res.json()
      if (res.ok) {
        setReponses(prev => prev.map(r => r._id === aId ? { ...r, content: data.content } : r))
        setEditingAnswer(null)
      } else alert(data.message || 'Erreur.')
    } finally { setSavingA(false) }
  }

  // ── Supprimer réponse ──
  const supprimerReponse = async (aId) => {
    if (!window.confirm('Supprimer cette réponse ?')) return
    const res = await apiFetch(`/api/answers/${aId}`, { method: 'DELETE' })
    if (!res) return
    if (res.ok) {
      setReponses(prev => prev.filter(r => r._id !== aId))
      setQuestion(prev => ({ ...prev, answersCount: Math.max(0, (prev.answersCount ?? 1) - 1) }))
    } else { const d = await res.json(); alert(d.message || 'Erreur.') }
  }

  // ── Marquer meilleure réponse ──
  const marquerMeilleure = async (aId) => {
    const res = await apiFetch(`/api/answers/${aId}`, {
      method: 'PUT',
      body: JSON.stringify({ isBest: true })
    })
    if (res?.ok) {
      setReponses(prev => prev.map(r => ({ ...r, isBest: r._id === aId })))
      setQuestion(prev => ({ ...prev, isResolved: true }))
    }
  }

  // ── Charger commentaires d'une réponse ──
  const toggleComments = async (answerId) => {
    const isOpen = showComments[answerId]
    setShowComments(prev => ({ ...prev, [answerId]: !isOpen }))
    if (!isOpen && !commentaires[answerId]) {
      const res = await fetch(`${API_URL}/api/comments/${answerId}`)
      if (res.ok) {
        const data = await res.json()
        setCommentaires(prev => ({ ...prev, [answerId]: data }))
      }
    }
  }

  // ── Soumettre commentaire ──
  const soumettreCommentaire = async (answerId) => {
    const content = newComment[answerId]?.trim()
    if (!content) return
    if (!token) { alert('Connectez-vous pour commenter.'); return navigate('/connexion') }
    const res = await apiFetch('/api/comments', {
      method: 'POST',
      body: JSON.stringify({ content, answerId })
    })
    if (!res) return
    const data = await res.json()
    if (res.ok) {
      setCommentaires(prev => ({ ...prev, [answerId]: [...(prev[answerId] || []), data] }))
      setNewComment(prev => ({ ...prev, [answerId]: '' }))
    } else alert(data.message || 'Erreur.')
  }

  // ── Supprimer commentaire ──
  const supprimerCommentaire = async (answerId, commentId) => {
    if (!window.confirm('Supprimer ce commentaire ?')) return
    const res = await apiFetch(`/api/comments/${commentId}`, { method: 'DELETE' })
    if (res?.ok) {
      setCommentaires(prev => ({
        ...prev,
        [answerId]: prev[answerId].filter(c => c._id !== commentId)
      }))
    }
  }

  // ── Modifier commentaire ──
  const sauvegarderCommentaire = async (answerId, commentId) => {
    const res = await apiFetch(`/api/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ content: editCommentText.trim() })
    })
    if (!res) return
    const data = await res.json()
    if (res.ok) {
      setCommentaires(prev => ({
        ...prev,
        [answerId]: prev[answerId].map(c => c._id === commentId ? data : c)
      }))
      setEditingComment(null)
    } else alert(data.message || 'Erreur.')
  }

  if (loading) return (
    <div className="flex justify-center items-center h-[60vh] text-gray-500">Chargement...</div>
  )
  if (!question) return null

  const auteurQuestion = question.author
    ? `${question.author.prenom || ''} ${question.author.nom || ''}`.trim() : ''
  const isOwnerQuestion = currentUser && question.author && question.author._id === currentUser.id

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">

      {/* ── Question ── */}
      <div className="border border-gray-200 rounded-lg p-6 mb-8 bg-white shadow-sm">
        {!editingQuestion ? (
          <>
            {question.isResolved && (
              <span className="inline-block bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full mb-3">
                ✓ Résolu
              </span>
            )}
            {question.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {question.tags.map((tag, i) => (
                  <span key={i}
                    onClick={() => navigate(`/?tag=${tag}`)}
                    className="bg-yellow-100 text-yellow-700 text-xs font-medium px-2 py-1 rounded cursor-pointer hover:bg-yellow-200">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <h1 className="text-2xl font-bold text-gray-900 mb-3">{question.title}</h1>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{question.description}</p>

            <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <button onClick={() => voterQuestion(1)} className="text-green-600 hover:text-green-800 text-xl font-bold px-2">▲</button>
                <span className="font-semibold text-gray-700">{question.votes ?? 0}</span>
                <button onClick={() => voterQuestion(-1)} className="text-red-500 hover:text-red-700 text-xl font-bold px-2">▼</button>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-sm text-gray-400 text-right">
                  {auteurQuestion && <p>Posée par <span className="font-medium text-gray-600">{auteurQuestion}</span></p>}
                  {question.createdAt && <p>{new Date(question.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>}
                </div>
                {isOwnerQuestion && (
                  <div className="flex gap-2 ml-2">
                    <button onClick={() => setEditingQuestion(true)}
                      className="text-xs border border-blue-400 text-blue-600 px-3 py-1 rounded hover:bg-blue-50">✏️ Modifier</button>
                    <button onClick={supprimerQuestion}
                      className="text-xs border border-red-400 text-red-600 px-3 py-1 rounded hover:bg-red-50">🗑️ Supprimer</button>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-3">
            <h2 className="font-bold text-gray-800">Modifier la question</h2>
            <input value={editQTitle} onChange={e => setEditQTitle(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500" placeholder="Titre" />
            <textarea rows={5} value={editQDesc} onChange={e => setEditQDesc(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 resize-none focus:outline-none focus:border-blue-500" placeholder="Description" />
            <input value={editQTags} onChange={e => setEditQTags(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500" placeholder="Tags (séparés par virgules)" />
            <div className="flex gap-3">
              <button onClick={sauvegarderQuestion} disabled={savingQ}
                className="bg-blue-600 text-white px-5 py-2 rounded font-bold hover:bg-blue-700 disabled:opacity-60">
                {savingQ ? 'Sauvegarde...' : '✅ Sauvegarder'}
              </button>
              <button onClick={() => setEditingQuestion(false)}
                className="border border-gray-400 text-gray-600 px-5 py-2 rounded hover:bg-gray-50">Annuler</button>
            </div>
          </div>
        )}
      </div>

      {/* ── Réponses ── */}
      <h2 className="text-xl font-bold text-gray-800 mb-4">
        {reponses.length} réponse{reponses.length !== 1 ? 's' : ''}
      </h2>
      {reponses.length === 0 && <p className="text-gray-400 mb-6">Soyez le premier à répondre !</p>}

      <div className="space-y-4 mb-10">
        {reponses.map((rep, i) => {
          const repId = rep._id || rep.id
          const auteurRep = rep.userId ? `${rep.userId.prenom || ''} ${rep.userId.nom || ''}`.trim() : ''
          const isOwnerRep = currentUser && rep.userId && rep.userId._id === currentUser.id
          const score = (rep.upVotes ?? 0) - (rep.downVotes ?? 0)
          const commentsVisible = showComments[repId]
          const repComments = commentaires[repId] || []

          return (
            <div key={repId || i}
              className={`border rounded-lg p-5 bg-white shadow-sm ${rep.isBest ? 'border-green-400' : 'border-gray-200'}`}>

              {rep.isBest && (
                <span className="inline-block bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded mb-2">
                  ✓ Meilleure réponse
                </span>
              )}

              {editingAnswer === repId ? (
                <div className="flex flex-col gap-3">
                  <textarea rows={4} value={editContent} onChange={e => setEditContent(e.target.value)}
                    className="border border-gray-300 rounded px-3 py-2 resize-none focus:outline-none focus:border-blue-500" />
                  <div className="flex gap-2">
                    <button onClick={() => sauvegarderReponse(repId)} disabled={savingA}
                      className="bg-blue-600 text-white px-4 py-1 rounded text-sm hover:bg-blue-700 disabled:opacity-60">
                      {savingA ? 'Sauvegarde...' : '✅ Sauvegarder'}
                    </button>
                    <button onClick={() => setEditingAnswer(null)}
                      className="border border-gray-400 text-gray-600 px-4 py-1 rounded text-sm">Annuler</button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{rep.content}</p>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <button onClick={() => voterReponse(repId, 'up')} className="text-green-600 hover:text-green-800 text-lg font-bold px-1">▲</button>
                      <span className="font-semibold text-gray-700">{score}</span>
                      <button onClick={() => voterReponse(repId, 'down')} className="text-red-500 hover:text-red-700 text-lg font-bold px-1">▼</button>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap justify-end">
                      <div className="text-sm text-gray-400 text-right">
                        {auteurRep && <p className="font-medium text-gray-600">{auteurRep}</p>}
                        {rep.createdAt && <p>{new Date(rep.createdAt).toLocaleDateString('fr-FR')}</p>}
                      </div>
                      {/* Marquer meilleure réponse — visible uniquement pour l'auteur de la question */}
                      {isOwnerQuestion && !rep.isBest && (
                        <button onClick={() => marquerMeilleure(repId)}
                          className="text-xs border border-green-500 text-green-600 px-2 py-1 rounded hover:bg-green-50">
                          ✓ Meilleure
                        </button>
                      )}
                      {isOwnerRep && (
                        <div className="flex gap-2">
                          <button onClick={() => { setEditingAnswer(repId); setEditContent(rep.content) }}
                            className="text-xs border border-blue-400 text-blue-600 px-2 py-1 rounded hover:bg-blue-50">✏️</button>
                          <button onClick={() => supprimerReponse(repId)}
                            className="text-xs border border-red-400 text-red-600 px-2 py-1 rounded hover:bg-red-50">🗑️</button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ── Commentaires ── */}
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <button onClick={() => toggleComments(repId)}
                      className="text-xs text-blue-500 hover:underline">
                      {commentsVisible ? '▲ Masquer' : `💬 Commentaires (${repComments.length})`}
                    </button>

                    {commentsVisible && (
                      <div className="mt-2 space-y-2">
                        {repComments.map(c => (
                          <div key={c._id} className="bg-gray-50 rounded px-3 py-2 text-sm">
                            {editingComment === c._id ? (
                              <div className="flex gap-2 items-center">
                                <input value={editCommentText} onChange={e => setEditCommentText(e.target.value)}
                                  className="flex-1 border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none" />
                                <button onClick={() => sauvegarderCommentaire(repId, c._id)}
                                  className="text-xs bg-blue-600 text-white px-2 py-1 rounded">✅</button>
                                <button onClick={() => setEditingComment(null)}
                                  className="text-xs border px-2 py-1 rounded">✕</button>
                              </div>
                            ) : (
                              <div className="flex items-start justify-between gap-2">
                                <span>
                                  <span className="font-medium text-gray-700">
                                    {c.userId?.prenom} {c.userId?.nom} :
                                  </span>{' '}
                                  {c.content}
                                </span>
                                {currentUser && c.userId?._id === currentUser.id && (
                                  <div className="flex gap-1 flex-shrink-0">
                                    <button onClick={() => { setEditingComment(c._id); setEditCommentText(c.content) }}
                                      className="text-blue-500 hover:text-blue-700 text-xs">✏️</button>
                                    <button onClick={() => supprimerCommentaire(repId, c._id)}
                                      className="text-red-500 hover:text-red-700 text-xs">🗑️</button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}

                        {/* Ajouter commentaire */}
                        {token && (
                          <div className="flex gap-2 mt-2">
                            <input
                              type="text"
                              placeholder="Ajouter un commentaire..."
                              value={newComment[repId] || ''}
                              onChange={e => setNewComment(prev => ({ ...prev, [repId]: e.target.value }))}
                              onKeyDown={e => e.key === 'Enter' && soumettreCommentaire(repId)}
                              className="flex-1 border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:border-blue-500"
                            />
                            <button onClick={() => soumettreCommentaire(repId)}
                              className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                              Envoyer
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* ── Formulaire nouvelle réponse ── */}
      <div className="border border-gray-200 rounded-lg p-6 bg-white shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Votre réponse</h3>
        {token ? (
          <form onSubmit={soumettreReponse} className="flex flex-col gap-3">
            <textarea rows={5} placeholder="Rédigez votre réponse ici..."
              value={nouvelleReponse} onChange={e => setNouvelleReponse(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500 resize-none" />
            <button type="submit" disabled={envoi}
              className="self-start bg-blue-600 text-white px-6 py-2 rounded font-bold hover:bg-blue-700 disabled:opacity-60">
              {envoi ? 'Envoi...' : 'Soumettre la réponse'}
            </button>
          </form>
        ) : (
          <p className="text-gray-500">
            <button onClick={() => navigate('/connexion')} className="text-blue-600 font-medium hover:underline">Connectez-vous</button>{' '}
            pour répondre à cette question.
          </p>
        )}
      </div>
    </div>
  )
}

export default Detail
