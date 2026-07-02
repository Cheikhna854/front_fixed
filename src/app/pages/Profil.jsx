import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, Edit2, Trash2, Check, X, User, Mail, MessageSquare, HelpCircle, Save } from 'lucide-react'
import { apiFetch } from '../../utils/api'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const Profil = () => {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const fileInputRef = useRef(null)

  const [profil, setProfil] = useState(null)
  const [questions, setQuestions] = useState([])
  const [reponses, setReponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [onglet, setOnglet] = useState('questions')

  const [editMode, setEditMode] = useState(false)
  const [editPrenom, setEditPrenom] = useState('')
  const [editNom, setEditNom] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editImage, setEditImage] = useState(null)
  const [editImagePreview, setEditImagePreview] = useState(null)
  const [savingProfil, setSavingProfil] = useState(false)

  const [editingQuestion, setEditingQuestion] = useState(null)
  const [editQTitle, setEditQTitle] = useState('')
  const [editQDesc, setEditQDesc] = useState('')
  const [editQTags, setEditQTags] = useState('')
  const [savingQ, setSavingQ] = useState(false)

  const [editingAnswer, setEditingAnswer] = useState(null)
  const [editAContent, setEditAContent] = useState('')
  const [savingA, setSavingA] = useState(false)

  useEffect(() => {
    if (!token) { navigate('/connexion'); return }
    const fetchProfil = async () => {
      try {
        const res = await apiFetch('/api/auth/profile')
        if (!res) return
        const data = await res.json()
        if (res.ok) {
          setProfil(data.user)
          setQuestions(data.questions || [])
          setReponses(data.answers || [])
          setEditPrenom(data.user.prenom || '')
          setEditNom(data.user.nom || '')
          setEditEmail(data.user.email || '')
        } else {
          navigate('/connexion')
        }
      } finally { setLoading(false) }
    }
    fetchProfil()
  }, [])

  const sauvegarderProfil = async () => {
    setSavingProfil(true)
    try {
      const formData = new FormData()
      formData.append('prenom', editPrenom)
      formData.append('nom', editNom)
      formData.append('email', editEmail)
      if (editImage) formData.append('image', editImage)

      const res = await apiFetch('/api/auth/profile', { method: 'PUT', body: formData })
      if (!res) return
      const data = await res.json()
      if (res.ok) {
        setProfil(data.user)
        localStorage.setItem('user', JSON.stringify(data.user))
        setEditMode(false)
        setEditImage(null)
        setEditImagePreview(null)
      } else alert(data.message || 'Erreur.')
    } finally { setSavingProfil(false) }
  }

  const onImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setEditImage(file)
    setEditImagePreview(URL.createObjectURL(file))
  }

  const supprimerQuestion = async (qId) => {
    if (!window.confirm('Supprimer cette question ?')) return
    const res = await apiFetch(`/api/questions/${qId}`, { method: 'DELETE' })
    if (res?.ok) setQuestions(prev => prev.filter(q => q._id !== qId))
    else { const d = await res?.json(); alert(d?.message || 'Erreur.') }
  }

  const sauvegarderQuestion = async (qId) => {
    setSavingQ(true)
    try {
      const res = await apiFetch(`/api/questions/${qId}`, {
        method: 'PUT',
        body: JSON.stringify({ title: editQTitle.trim(), description: editQDesc.trim(), tags: editQTags.split(',').map(t => t.trim()).filter(Boolean) })
      })
      if (!res) return
      const data = await res.json()
      if (res.ok) { setQuestions(prev => prev.map(q => q._id === qId ? data : q)); setEditingQuestion(null) }
      else alert(data.message || 'Erreur.')
    } finally { setSavingQ(false) }
  }

  const supprimerReponse = async (aId) => {
    if (!window.confirm('Supprimer cette réponse ?')) return
    const res = await apiFetch(`/api/answers/${aId}`, { method: 'DELETE' })
    if (res?.ok) setReponses(prev => prev.filter(r => r._id !== aId))
    else { const d = await res?.json(); alert(d?.message || 'Erreur.') }
  }

  const sauvegarderReponse = async (aId) => {
    setSavingA(true)
    try {
      const res = await apiFetch(`/api/answers/${aId}`, { method: 'PUT', body: JSON.stringify({ content: editAContent.trim() }) })
      if (!res) return
      const data = await res.json()
      if (res.ok) { setReponses(prev => prev.map(r => r._id === aId ? { ...r, content: data.content } : r)); setEditingAnswer(null) }
      else alert(data.message || 'Erreur.')
    } finally { setSavingA(false) }
  }

  if (loading) return <div className="flex justify-center items-center h-[60vh] text-gray-500">Chargement...</div>
  if (!profil) return null

  const initiales = `${profil.prenom?.[0] || ''}${profil.nom?.[0] || ''}`.toUpperCase()
  const photoUrl = profil.image ? `${API_URL}/uploads/${profil.image}` : null

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">

      {/* ── Carte profil ── */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-8">
        {!editMode ? (
          <div className="flex flex-wrap items-center gap-5">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-full overflow-hidden bg-blue-600 flex items-center justify-center flex-shrink-0 border-4 border-blue-100">
              {photoUrl
                ? <img src={photoUrl} alt="Photo de profil" className="w-full h-full object-cover"
                    onError={e => { e.target.style.display='none' }} />
                : <span className="text-white text-2xl font-bold">{initiales}</span>
              }
            </div>

            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">{profil.prenom} {profil.nom}</h1>
              <p className="flex items-center gap-1 text-gray-500 text-sm mt-1"><Mail size={13} /> {profil.email}</p>
              {profil.createdAt && (
                <p className="text-gray-400 text-xs mt-1">
                  Membre depuis {new Date(profil.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                </p>
              )}
            </div>

            <div className="flex gap-6 text-center">
              <div>
                <p className="text-2xl font-bold text-blue-600">{questions.length}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1"><HelpCircle size={11} /> Questions</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{reponses.length}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1"><MessageSquare size={11} /> Réponses</p>
              </div>
            </div>

            <button onClick={() => setEditMode(true)}
              className="flex items-center gap-1.5 border border-blue-500 text-blue-600 px-4 py-1.5 rounded-lg hover:bg-blue-50 text-sm font-medium transition-colors">
              <Edit2 size={14} /> Modifier
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <h2 className="font-bold text-lg text-gray-800 flex items-center gap-2"><Edit2 size={18} /> Modifier le profil</h2>

            {/* Photo */}
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-full overflow-hidden bg-blue-600 flex items-center justify-center flex-shrink-0 border-4 border-blue-100">
                {editImagePreview
                  ? <img src={editImagePreview} className="w-full h-full object-cover" />
                  : photoUrl
                    ? <img src={photoUrl} className="w-full h-full object-cover" />
                    : <span className="text-white text-2xl font-bold">{initiales}</span>
                }
              </div>
              <div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onImageChange} />
                <button onClick={() => fileInputRef.current.click()}
                  className="flex items-center gap-2 border border-gray-400 text-gray-600 px-3 py-1.5 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                  <Camera size={15} /> Changer la photo
                </button>
                {editImagePreview && <p className="text-xs text-green-600 mt-1">✓ Nouvelle photo sélectionnée</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[['Prénom', editPrenom, setEditPrenom], ['Nom', editNom, setEditNom]].map(([label, val, set]) => (
                <div key={label} className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">{label}</label>
                  <input value={val} onChange={e => set(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-1"><Mail size={13} /> Email</label>
              <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
            </div>

            <div className="flex gap-3 mt-1">
              <button onClick={sauvegarderProfil} disabled={savingProfil}
                className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-60 text-sm transition-colors">
                <Save size={15} /> {savingProfil ? 'Sauvegarde...' : 'Sauvegarder'}
              </button>
              <button onClick={() => { setEditMode(false); setEditImage(null); setEditImagePreview(null) }}
                className="flex items-center gap-2 border border-gray-400 text-gray-600 px-5 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                <X size={15} /> Annuler
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Onglets ── */}
      <div className="flex border-b border-gray-200 mb-6">
        <button onClick={() => setOnglet('questions')}
          className={`flex items-center gap-2 px-5 py-2 font-medium text-sm transition-colors ${onglet === 'questions' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
          <HelpCircle size={15} /> Questions ({questions.length})
        </button>
        <button onClick={() => setOnglet('reponses')}
          className={`flex items-center gap-2 px-5 py-2 font-medium text-sm transition-colors ${onglet === 'reponses' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
          <MessageSquare size={15} /> Réponses ({reponses.length})
        </button>
      </div>

      {/* ── Questions ── */}
      {onglet === 'questions' && (
        <div className="space-y-3">
          {questions.length === 0
            ? <p className="text-gray-400">Vous n'avez pas encore posé de question.</p>
            : questions.map(q => (
              <div key={q._id} className="border border-gray-200 rounded-lg p-4 bg-white">
                {editingQuestion === q._id ? (
                  <div className="flex flex-col gap-3">
                    <input value={editQTitle} onChange={e => setEditQTitle(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" placeholder="Titre" />
                    <textarea rows={3} value={editQDesc} onChange={e => setEditQDesc(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-blue-500" placeholder="Description" />
                    <input value={editQTags} onChange={e => setEditQTags(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" placeholder="Tags (virgules)" />
                    <div className="flex gap-2">
                      <button onClick={() => sauvegarderQuestion(q._id)} disabled={savingQ}
                        className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-60">
                        <Check size={14} /> {savingQ ? '...' : 'Sauvegarder'}
                      </button>
                      <button onClick={() => setEditingQuestion(null)}
                        className="flex items-center gap-1.5 border border-gray-400 text-gray-600 px-4 py-1.5 rounded-lg text-sm">
                        <X size={14} /> Annuler
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <h3 onClick={() => navigate(`/detail/${q._id}`)}
                        className="font-semibold text-gray-800 hover:text-blue-600 cursor-pointer flex-1">{q.title}</h3>
                      <span className="text-xs text-gray-400 whitespace-nowrap">
                        {q.createdAt ? new Date(q.createdAt).toLocaleDateString('fr-FR') : ''}
                      </span>
                    </div>
                    {q.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {q.tags.map((tag, j) => (
                          <span key={j} className="bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded">{tag}</span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Check size={11} /> {q.votes ?? 0} votes</span>
                        <span className="flex items-center gap-1"><MessageSquare size={11} /> {q.answersCount ?? 0}</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => { setEditingQuestion(q._id); setEditQTitle(q.title); setEditQDesc(q.description); setEditQTags((q.tags||[]).join(', ')) }}
                          className="flex items-center gap-1 text-xs border border-blue-400 text-blue-600 px-3 py-1 rounded-lg hover:bg-blue-50">
                          <Edit2 size={11} /> Modifier
                        </button>
                        <button onClick={() => supprimerQuestion(q._id)}
                          className="flex items-center gap-1 text-xs border border-red-400 text-red-600 px-3 py-1 rounded-lg hover:bg-red-50">
                          <Trash2 size={11} /> Supprimer
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))
          }
        </div>
      )}

      {/* ── Réponses ── */}
      {onglet === 'reponses' && (
        <div className="space-y-3">
          {reponses.length === 0
            ? <p className="text-gray-400">Vous n'avez pas encore répondu à une question.</p>
            : reponses.map(r => (
              <div key={r._id} className="border border-gray-200 rounded-lg p-4 bg-white">
                {r.questionId && (
                  <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                    <HelpCircle size={11} /> Répondu à :{' '}
                    <span onClick={() => navigate(`/detail/${r.questionId._id}`)}
                      className="text-blue-600 font-medium cursor-pointer hover:underline">{r.questionId.title}</span>
                  </p>
                )}
                {editingAnswer === r._id ? (
                  <div className="flex flex-col gap-3">
                    <textarea rows={3} value={editAContent} onChange={e => setEditAContent(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-blue-500" />
                    <div className="flex gap-2">
                      <button onClick={() => sauvegarderReponse(r._id)} disabled={savingA}
                        className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-60">
                        <Check size={14} /> {savingA ? '...' : 'Sauvegarder'}
                      </button>
                      <button onClick={() => setEditingAnswer(null)}
                        className="flex items-center gap-1.5 border border-gray-400 text-gray-600 px-4 py-1.5 rounded-lg text-sm">
                        <X size={14} /> Annuler
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-gray-700 text-sm line-clamp-2">{r.content}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-gray-400">{r.createdAt ? new Date(r.createdAt).toLocaleDateString('fr-FR') : ''}</span>
                      <div className="flex gap-2">
                        <button onClick={() => { setEditingAnswer(r._id); setEditAContent(r.content) }}
                          className="flex items-center gap-1 text-xs border border-blue-400 text-blue-600 px-3 py-1 rounded-lg hover:bg-blue-50">
                          <Edit2 size={11} /> Modifier
                        </button>
                        <button onClick={() => supprimerReponse(r._id)}
                          className="flex items-center gap-1 text-xs border border-red-400 text-red-600 px-3 py-1 rounded-lg hover:bg-red-50">
                          <Trash2 size={11} /> Supprimer
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))
          }
        </div>
      )}
    </div>
  )
}

export default Profil
