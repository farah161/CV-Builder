import { create } from 'zustand'

const defaultCV = {
  prenom: '',
  nom: '',
  titre: '',
  email: '',
  telephone: '',
  accroche: '',
  experiences: [],
  formations: [],
  competences_techniques: [],
  competences_humaines: [],
}

export const useCVStore = create((set, get) => ({
  cv: { ...defaultCV },
  isLoading: false,
  matchResult: null,

  // ── Setters basiques ──────────────────────────────────────
  setField: (field, value) =>
    set(state => ({ cv: { ...state.cv, [field]: value } })),

  setCV: (data) => set({ cv: { ...defaultCV, ...data } }),

  resetCV: () => set({ cv: { ...defaultCV } }),

  // ── Import PDF ────────────────────────────────────────────
  importPDF: async (file) => {
    set({ isLoading: true })
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('http://localhost:8000/api/import-pdf', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Erreur import PDF')
      }

      const data = await res.json()
      set({ cv: data })
      return { success: true }
    } catch (e) {
      return { success: false, error: e.message }
    } finally {
      set({ isLoading: false })
    }
  },

  // ── Export PDF ────────────────────────────────────────────
  exportPDF: async () => {
    const { cv } = get()
    const res = await fetch('http://localhost:8000/api/export/pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cv),
    })
    if (!res.ok) throw new Error('Erreur export PDF')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${cv.prenom}_${cv.nom}_CV.pdf`
    a.click()
    URL.revokeObjectURL(url)
  },

  // ── Export DOCX ───────────────────────────────────────────
  exportDOCX: async () => {
    const { cv } = get()
    const res = await fetch('http://localhost:8000/api/export/docx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cv),
    })
    if (!res.ok) throw new Error('Erreur export DOCX')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${cv.prenom}_${cv.nom}_CV.docx`
    a.click()
    URL.revokeObjectURL(url)
  },

  // ── Job Matching ──────────────────────────────────────────
  matchJob: async (cvText, jobDescription) => {
    set({ isLoading: true, matchResult: null })
    try {
      const res = await fetch('http://localhost:8000/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cv_text: cvText, job_description: jobDescription }),
      })
      if (!res.ok) throw new Error('Erreur matching')
      const result = await res.json()
      set({ matchResult: result })
      return result
    } catch (e) {
      throw e
    } finally {
      set({ isLoading: false })
    }
  },

  // ── Expériences ───────────────────────────────────────────
  addExperience: () =>
    set(state => ({
      cv: {
        ...state.cv,
        experiences: [
          ...state.cv.experiences,
          { entreprise: '', poste: '', date_debut: '', date_fin: '', missions: [''] }
        ]
      }
    })),

  updateExperience: (index, field, value) =>
    set(state => {
      const exps = [...state.cv.experiences]
      exps[index] = { ...exps[index], [field]: value }
      return { cv: { ...state.cv, experiences: exps } }
    }),

  removeExperience: (index) =>
    set(state => ({
      cv: {
        ...state.cv,
        experiences: state.cv.experiences.filter((_, i) => i !== index)
      }
    })),

  // ── Formations ────────────────────────────────────────────
  addFormation: () =>
    set(state => ({
      cv: {
        ...state.cv,
        formations: [
          ...state.cv.formations,
          { diplome: '', etablissement: '', date_debut: '', date_fin: '' }
        ]
      }
    })),

  updateFormation: (index, field, value) =>
    set(state => {
      const forms = [...state.cv.formations]
      forms[index] = { ...forms[index], [field]: value }
      return { cv: { ...state.cv, formations: forms } }
    }),

  removeFormation: (index) =>
    set(state => ({
      cv: {
        ...state.cv,
        formations: state.cv.formations.filter((_, i) => i !== index)
      }
    })),
}))
