'use client'
import { useState } from 'react'
import { useCVStore } from '@/store/cvStore'
import Link from 'next/link'

export default function DashboardPage() {
  const { importPDF, isLoading } = useCVStore()
  const [dragOver, setDragOver] = useState(false)
  const [message, setMessage] = useState(null)

  const handleFile = async (file) => {
    if (!file || !file.name.endsWith('.pdf')) {
      setMessage({ type: 'error', text: 'Seuls les fichiers PDF sont acceptés.' })
      return
    }
    const result = await importPDF(file)
    if (result.success) {
      setMessage({ type: 'success', text: 'CV importé avec succès !' })
      setTimeout(() => window.location.href = '/editor', 800)
    } else {
      setMessage({ type: 'error', text: result.error })
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f] p-8 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
      <p className="text-gray-500 text-sm mb-8">Gérez vos CVs et résultats de matching.</p>

      {/* Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <Link href="/editor" className="bg-[#16161f] border border-white/10 rounded-xl p-5 hover:border-white/20 transition cursor-pointer">
          <div className="text-blue-400 text-xl mb-3">+</div>
          <div className="text-white font-semibold text-sm">Nouveau CV</div>
          <div className="text-gray-500 text-xs mt-1">Démarrer depuis un modèle vierge</div>
        </Link>

        <div
          className={`bg-[#16161f] border rounded-xl p-5 cursor-pointer transition ${dragOver ? 'border-blue-500 bg-blue-500/10' : 'border-white/10 hover:border-white/20'}`}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}
          onClick={() => document.getElementById('pdf-input').click()}
        >
          <input id="pdf-input" type="file" accept=".pdf" className="hidden" onChange={e => handleFile(e.target.files[0])} />
          <div className="text-blue-400 text-xl mb-3">⇪</div>
          <div className="text-white font-semibold text-sm">
            {isLoading ? 'Import en cours...' : 'Importer un PDF'}
          </div>
          <div className="text-gray-500 text-xs mt-1">Extraction automatique par IA</div>
        </div>

        <Link href="/matcher" className="bg-[#16161f] border border-white/10 rounded-xl p-5 hover:border-white/20 transition cursor-pointer">
          <div className="text-blue-400 text-xl mb-3">◈</div>
          <div className="text-white font-semibold text-sm">Job Matcher</div>
          <div className="text-gray-500 text-xs mt-1">Scorer votre CV contre une offre</div>
        </Link>
      </div>

      {message && (
        <div className={`p-3 rounded-lg text-sm mb-6 ${message.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
          {message.text}
        </div>
      )}

      <p className="text-gray-600 text-xs mt-8 text-center">CV Craft — ExpertNow Professional Resume Builder</p>
    </main>
  )
}
