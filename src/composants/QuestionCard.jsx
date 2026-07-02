import { useNavigate } from 'react-router-dom'
import { ThumbsUp, MessageCircle, CheckCircle, User } from 'lucide-react'

const QuestionCard = ({ question }) => {
  const navigate = useNavigate()

  const titre = question.title || 'Question sans titre'
  const description = question.description || ''
  const auteur = question.author
    ? `${question.author.prenom || ''} ${question.author.nom || ''}`.trim()
    : (typeof question.auteur === 'string' ? question.auteur : '')
  const nombreReponses = question.answersCount ?? 0

  return (
    <div
      onClick={() => navigate(`/detail/${question._id || question.id}`)}
      className="border border-gray-200 rounded-lg p-5 bg-white shadow-sm hover:border-blue-400 hover:shadow-md cursor-pointer transition-all"
    >
      <div className="flex items-start gap-4">

        {/* Stats */}
        <div className="flex flex-col items-center gap-2 text-xs text-gray-500 flex-shrink-0 min-w-[55px]">
          <div className={`flex flex-col items-center px-2 py-1.5 rounded-lg w-full ${(question.votes ?? 0) > 0 ? 'bg-green-50 text-green-700' : 'bg-gray-50'}`}>
            <ThumbsUp size={14} className="mb-0.5" />
            <span className="font-bold text-base">{question.votes ?? 0}</span>
            <span className="text-xs">vote{(question.votes ?? 0) !== 1 ? 's' : ''}</span>
          </div>
          <div className={`flex flex-col items-center px-2 py-1.5 rounded-lg w-full ${nombreReponses > 0 ? 'bg-blue-50 text-blue-700' : 'bg-gray-50'}`}>
            <MessageCircle size={14} className="mb-0.5" />
            <span className="font-bold text-base">{nombreReponses}</span>
            <span className="text-xs">rép.</span>
          </div>
        </div>

        {/* Contenu */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {question.isResolved && (
              <span className="flex items-center gap-1 bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">
                <CheckCircle size={11} /> Résolu
              </span>
            )}
            <h2 className="text-base font-semibold text-blue-700 hover:text-blue-900">{titre}</h2>
          </div>

          <p className="text-gray-500 text-sm line-clamp-2 mb-2">{description}</p>

          {/* Tags */}
          {question.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {question.tags.map((tag, i) => (
                <span key={i}
                  onClick={(e) => { e.stopPropagation(); navigate(`/?tag=${tag}`) }}
                  className="bg-orange-100 text-orange-700 text-xs font-medium px-2 py-0.5 rounded hover:bg-orange-200 cursor-pointer">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Auteur + date */}
          <div className="flex items-center justify-end gap-2 text-xs text-gray-400">
            <User size={12} />
            {auteur && <span className="font-medium text-gray-600">{auteur}</span>}
            {question.createdAt && (
              <span>{new Date(question.createdAt).toLocaleDateString('fr-FR')}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default QuestionCard
