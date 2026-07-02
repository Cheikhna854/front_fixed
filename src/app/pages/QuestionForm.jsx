import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, X, Tag, FileText, Type } from 'lucide-react'
import { apiFetch } from '../../utils/api'

const QuestionForm = () => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) return alert('Veuillez remplir le titre et la description.')
    const token = localStorage.getItem('token')
    if (!token) { navigate('/connexion'); return }

    const tagsArray = tags.split(',').map(t => t.trim()).filter(t => t !== '')
    try {
      setLoading(true)
      const res = await apiFetch('/api/questions', {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), description: description.trim(), tags: tagsArray })
      })
      if (!res) return
      const result = await res.json()
      if (res.ok) { navigate('/') }
      else alert(result.message || 'Erreur lors de la publication.')
    } catch { alert('Erreur serveur.') }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
        <FileText size={24} className="text-blue-600" />
        Poser une question
      </h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-gray-700 flex items-center gap-1">
            <Type size={15} /> Titre <span className="text-red-500">*</span>
          </label>
          <input type="text" placeholder="Ex: Comment utiliser useEffect dans React ?"
            value={title} onChange={e => setTitle(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500" />
          <p className="text-xs text-gray-400">Soyez précis et imaginez que vous posez la question à quelqu'un.</p>
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-gray-700 flex items-center gap-1">
            <FileText size={15} /> Description <span className="text-red-500">*</span>
          </label>
          <textarea rows={8} placeholder="Décrivez votre problème en détail..."
            value={description} onChange={e => setDescription(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 resize-none" />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-gray-700 flex items-center gap-1">
            <Tag size={15} /> Tags
          </label>
          <input type="text" placeholder="Ex: javascript, react, nodejs"
            value={tags} onChange={e => setTags(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500" />
          {tags && (
            <div className="flex flex-wrap gap-2 mt-1">
              {tags.split(',').map((t, i) => t.trim() && (
                <span key={i} className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-1 rounded">
                  {t.trim()}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-2">
          <button type="submit" disabled={loading}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-60 transition-colors">
            <Send size={16} />
            {loading ? 'Publication...' : 'Publier la question'}
          </button>
          <button type="button" onClick={() => navigate('/')}
            className="flex items-center gap-2 border border-gray-400 text-gray-600 px-6 py-2 rounded-lg hover:bg-gray-100 transition-colors">
            <X size={16} />
            Annuler
          </button>
        </div>
      </form>
    </div>
  )
}

export default QuestionForm
