'use client'
import { useState } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { useCVStore } from '@/store/cvStore'

export default function EditorPage() {
  const {
    cv, setField,
    addExperience, updateExperience, removeExperience,
    addFormation, updateFormation, removeFormation,
    exportPDF, exportDOCX,
  } = useCVStore()

  const [showExport, setShowExport] = useState(false)
  const [sections, setSections] = useState(['experiences', 'formations', 'competences'])

  const onDragEnd = (result) => {
    if (!result.destination) return
    const items = Array.from(sections)
    const [moved] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, moved)
    setSections(items)
  }

  const inputClass = "w-full bg-[#0a0a0f] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-blue-500 transition"
  const labelClass = "text-gray-500 text-xs font-bold uppercase tracking-widest block mb-1"

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Toolbar */}
      <div className="h-11 bg-[#111118] border-b border-white/10 flex items-center px-4 gap-3">
        <span className="text-gray-500 text-xs">
          Tip: <kbd className="bg-[#16161f] border border-white/10 rounded px-1 text-white text-xs">Ctrl+B</kbd> gras,
          <kbd className="bg-[#16161f] border border-white/10 rounded px-1 text-white text-xs ml-1">Ctrl+I</kbd> italique
        </span>
        <div className="flex-1" />
        <button className="bg-[#16161f] border border-white/10 text-gray-300 rounded-md px-3 py-1 text-xs hover:border-white/20 transition">
          Reset
        </button>
        <button className="bg-[#16161f] border border-white/10 text-gray-300 rounded-md px-3 py-1 text-xs hover:border-white/20 transition">
          Save
        </button>
        <div className="relative">
          <button onClick={() => setShowExport(v => !v)} className="bg-blue-600 text-white rounded-md px-3 py-1 text-xs font-bold hover:bg-blue-500 transition">
            Export ▾
          </button>
          {showExport && (
            <div className="absolute right-0 top-8 bg-[#16161f] border border-white/10 rounded-xl p-1 min-w-44 z-50">
              {[
                { label: 'Export as PDF', action: exportPDF },
                { label: 'Export as DOCX', action: exportDOCX },
              ].map(o => (
                <button key={o.label} onClick={() => { o.action(); setShowExport(false) }}
                  className="w-full text-left px-3 py-2 text-gray-300 text-xs hover:bg-white/5 rounded-lg transition">
                  {o.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 gap-6 p-6 max-w-6xl mx-auto w-full">
        {/* Formulaire gauche */}
        <div className="w-80 flex-shrink-0 space-y-4 overflow-y-auto">
          {/* Infos personnelles */}
          <div className="bg-[#16161f] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="text-white font-bold text-xs uppercase tracking-widest mb-2">Informations</div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className={labelClass}>Prénom</label><input className={inputClass} value={cv.prenom} onChange={e => setField('prenom', e.target.value)} /></div>
              <div><label className={labelClass}>Nom</label><input className={inputClass} value={cv.nom} onChange={e => setField('nom', e.target.value)} /></div>
            </div>
            <div><label className={labelClass}>Titre</label><input className={inputClass} value={cv.titre} onChange={e => setField('titre', e.target.value)} /></div>
            <div><label className={labelClass}>Email</label><input className={inputClass} value={cv.email} onChange={e => setField('email', e.target.value)} /></div>
            <div><label className={labelClass}>Téléphone</label><input className={inputClass} value={cv.telephone} onChange={e => setField('telephone', e.target.value)} /></div>
            <div>
              <label className={labelClass}>Accroche</label>
              <textarea className={inputClass + " resize-none"} rows={3} value={cv.accroche} onChange={e => setField('accroche', e.target.value)} />
            </div>
          </div>

          {/* Sections drag-and-drop */}
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="sections">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                  {sections.map((section, index) => (
                    <Draggable key={section} draggableId={section} index={index}>
                      {(prov) => (
                        <div ref={prov.innerRef} {...prov.draggableProps} className="bg-[#16161f] border border-white/10 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <span {...prov.dragHandleProps} className="text-gray-600 cursor-grab text-lg">⠿</span>
                            <div className="text-white font-bold text-xs uppercase tracking-widest">
                              {section === 'experiences' ? 'Expériences' : section === 'formations' ? 'Formations' : 'Compétences'}
                            </div>
                          </div>

                          {section === 'experiences' && (
                            <>
                              {cv.experiences.map((exp, i) => (
                                <div key={i} className="mb-3 p-3 bg-[#0a0a0f] rounded-lg space-y-2">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div><label className={labelClass}>Entreprise</label><input className={inputClass} value={exp.entreprise} onChange={e => updateExperience(i, 'entreprise', e.target.value)} /></div>
                                    <div><label className={labelClass}>Poste</label><input className={inputClass} value={exp.poste} onChange={e => updateExperience(i, 'poste', e.target.value)} /></div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2">
                                    <div><label className={labelClass}>Début</label><input className={inputClass} value={exp.date_debut} onChange={e => updateExperience(i, 'date_debut', e.target.value)} /></div>
                                    <div><label className={labelClass}>Fin</label><input className={inputClass} value={exp.date_fin} onChange={e => updateExperience(i, 'date_fin', e.target.value)} /></div>
                                  </div>
                                  <button onClick={() => removeExperience(i)} className="text-red-500 text-xs hover:text-red-400">Supprimer</button>
                                </div>
                              ))}
                              <button onClick={addExperience} className="w-full border border-dashed border-white/20 text-gray-500 rounded-lg py-2 text-xs hover:border-blue-500 hover:text-blue-400 transition">
                                + Ajouter une expérience
                              </button>
                            </>
                          )}

                          {section === 'formations' && (
                            <>
                              {cv.formations.map((form, i) => (
                                <div key={i} className="mb-3 p-3 bg-[#0a0a0f] rounded-lg space-y-2">
                                  <div><label className={labelClass}>Diplôme</label><input className={inputClass} value={form.diplome} onChange={e => updateFormation(i, 'diplome', e.target.value)} /></div>
                                  <div><label className={labelClass}>Établissement</label><input className={inputClass} value={form.etablissement} onChange={e => updateFormation(i, 'etablissement', e.target.value)} /></div>
                                  <div className="grid grid-cols-2 gap-2">
                                    <div><label className={labelClass}>Début</label><input className={inputClass} value={form.date_debut} onChange={e => updateFormation(i, 'date_debut', e.target.value)} /></div>
                                    <div><label className={labelClass}>Fin</label><input className={inputClass} value={form.date_fin} onChange={e => updateFormation(i, 'date_fin', e.target.value)} /></div>
                                  </div>
                                  <button onClick={() => removeFormation(i)} className="text-red-500 text-xs hover:text-red-400">Supprimer</button>
                                </div>
                              ))}
                              <button onClick={addFormation} className="w-full border border-dashed border-white/20 text-gray-500 rounded-lg py-2 text-xs hover:border-blue-500 hover:text-blue-400 transition">
                                + Ajouter une formation
                              </button>
                            </>
                          )}

                          {section === 'competences' && (
                            <div className="space-y-2">
                              <div>
                                <label className={labelClass}>Techniques (séparées par virgule)</label>
                                <input className={inputClass} value={cv.competences_techniques.join(', ')}
                                  onChange={e => setField('competences_techniques', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} />
                              </div>
                              <div>
                                <label className={labelClass}>Humaines (séparées par virgule)</label>
                                <input className={inputClass} value={cv.competences_humaines.join(', ')}
                                  onChange={e => setField('competences_humaines', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>

        {/* Aperçu CV */}
        <div className="flex-1 flex justify-center">
          <div className="w-[620px] bg-white rounded shadow-2xl p-12 font-serif text-gray-900 text-sm leading-relaxed min-h-[800px]">
            <div className="text-right text-blue-600 font-bold text-lg mb-4" style={{ fontFamily: 'sans-serif' }}>ExpertNow</div>
            <h1 className="text-center text-2xl font-bold tracking-widest mb-1">{cv.prenom} {cv.nom}</h1>
            <p className="text-center text-sm tracking-widest text-gray-500 mb-1">{cv.titre}</p>
            {(cv.email || cv.telephone) && (
              <p className="text-center text-xs text-gray-400 italic mb-6">{cv.email} {cv.email && cv.telephone ? '|' : ''} {cv.telephone}</p>
            )}
            {cv.accroche && (
              <>
                <SectionTitle>Profil</SectionTitle>
                <p className="text-xs text-gray-700 mb-4">{cv.accroche}</p>
              </>
            )}
            {cv.experiences.length > 0 && (
              <>
                <SectionTitle>Expériences Professionnelles</SectionTitle>
                {cv.experiences.map((exp, i) => (
                  <div key={i} className="mb-3">
                    <p className="font-bold text-xs">{exp.poste} — {exp.entreprise}</p>
                    <p className="text-xs text-gray-400 italic">{exp.date_debut} → {exp.date_fin}</p>
                    {exp.missions.map((m, j) => <p key={j} className="text-xs text-gray-600 pl-3">• {m}</p>)}
                  </div>
                ))}
              </>
            )}
            {cv.formations.length > 0 && (
              <>
                <SectionTitle>Formations</SectionTitle>
                {cv.formations.map((f, i) => (
                  <div key={i} className="mb-2">
                    <p className="font-bold text-xs">{f.diplome}</p>
                    <p className="text-xs text-gray-400 italic">{f.etablissement} | {f.date_debut} – {f.date_fin}</p>
                  </div>
                ))}
              </>
            )}
            {cv.competences_techniques.length > 0 && (
              <>
                <SectionTitle>Compétences Techniques</SectionTitle>
                <p className="text-xs text-gray-700">{cv.competences_techniques.join('  •  ')}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function SectionTitle({ children }) {
  return (
    <div className="mb-2 mt-4">
      <p className="font-bold text-xs uppercase tracking-widest text-gray-800">{children}</p>
      <div className="h-px bg-red-400 mt-1" />
    </div>
  )
}
