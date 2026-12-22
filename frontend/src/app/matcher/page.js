'use client'
import { useState } from 'react'
import { useCVStore } from '@/store/cvStore'

export default function MatcherPage() {
  const { matchJob, isLoading, matchResult } = useCVStore()
  const [cvText, setCvText] = useState('')
  const [jobText, setJobText] = useState('')

  const handleAnalyze = async () => {
    if (!cvText.trim() || !jobText.trim()) return
    await matchJob(cvText, jobText)
  }

  const scoreColor = matchResult
    ? matchResult.score >= 70 ? '#22c55e' : matchResult.score >= 40 ? '#f59e0b' : '#ef4444'
    : '#4f7ef8'

  const inputClass = "w-full h-48 bg-[#16161f] border border-white/10 rounded-xl p-4 text-white text-sm resize-none outline-none focus:border-blue-500 transition font-sans"

  return (
    <main className="min-h-screen bg-[#0a0a0f] p-8 max-w-5xl mx-auto">
      <h1 className="text-xl font-bold text-white mb-1">Matching Candidat</h1>
      <p className="text-gray-500 text-sm mb-8">Analysez la correspondance entre un CV et une offre d'emploi.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <div>
          <label className="text-gray-500 text-xs font-bold uppercase tracking-widest block mb-2">CV du candidat</label>
          <textarea className={inputClass} placeholder="Collez le texte du CV ici..." value={cvText} onChange={e => setCvText(e.target.value)} />
        </div>
        <div>
          <label className="text-gray-500 text-xs font-bold uppercase tracking-widest block mb-2">Offre d'emploi</label>
          <textarea className={inputClass} placeholder="Collez la description du poste ici..." value={jobText} onChange={e => setJobText(e.target.value)} />
        </div>
      </div>

      <button
        onClick={handleAnalyze}
        disabled={isLoading || !cvText.trim() || !jobText.trim()}
        className="w-full bg-blue-600 text-white rounded-xl py-3 text-sm font-bold mb-8 disabled:opacity-40 hover:bg-blue-500 transition"
      >
        {isLoading ? 'Analyse IA en cours...' : 'Analyser avec l\'IA →'}
      </button>

      {matchResult && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Score */}
          <div className="bg-[#16161f] border border-white/10 rounded-xl p-6 flex flex-col items-center justify-center gap-3">
            <svg width="100" height="100" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="#ffffff0f" strokeWidth="7"/>
              <circle cx="50" cy="50" r="40" fill="none" stroke={scoreColor} strokeWidth="7"
                strokeDasharray={`${(matchResult.score / 100) * 251} 251`}
                strokeLinecap="round" transform="rotate(-90 50 50)" />
              <text x="50" y="56" textAnchor="middle" fill={scoreColor} fontSize="20" fontWeight="700" fontFamily="sans-serif">{matchResult.score}%</text>
            </svg>
            <div className="text-sm font-bold uppercase tracking-wide" style={{ color: scoreColor }}>
              {matchResult.recommendation}
            </div>
            <div className="text-gray-500 text-xs text-center">Score de correspondance</div>
          </div>

          {/* Matching / Missing */}
          <div className="space-y-4">
            <div className="bg-[#16161f] border border-white/10 rounded-xl p-4">
              <div className="text-green-400 font-bold text-xs mb-3 flex items-center gap-2">✓ Compétences présentes</div>
              <div className="flex flex-wrap gap-2">
                {matchResult.matching?.map(s => (
                  <span key={s} className="bg-green-500/15 text-green-400 border border-green-500/25 rounded-full px-3 py-1 text-xs font-semibold">{s}</span>
                ))}
              </div>
            </div>
            <div className="bg-[#16161f] border border-white/10 rounded-xl p-4">
              <div className="text-red-400 font-bold text-xs mb-3 flex items-center gap-2">✕ Compétences manquantes</div>
              <div className="flex flex-wrap gap-2">
                {matchResult.missing?.map(s => (
                  <span key={s} className="bg-red-500/15 text-red-400 border border-red-500/25 rounded-full px-3 py-1 text-xs font-semibold">{s}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Suggestion + Note */}
          <div className="space-y-4">
            <div className="bg-[#16161f] border border-blue-500/30 rounded-xl p-4">
              <div className="text-blue-400 font-bold text-xs mb-2">💡 Suggestion IA</div>
              <p className="text-gray-300 text-xs leading-relaxed">{matchResult.suggestion}</p>
            </div>
            <div className="bg-[#16161f] border border-white/10 rounded-xl p-4">
              <div className="text-gray-500 font-bold text-xs mb-2">Note consultant</div>
              <p className="text-gray-500 text-xs leading-relaxed italic">"{matchResult.note}"</p>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
