import tempfile
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH


def add_section_title(doc: Document, title: str):
    """Ajoute un titre de section stylisé avec ligne rouge."""
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    run = p.add_run(title.upper())
    run.bold = True
    run.font.size = Pt(12)
    run.font.color.rgb = RGBColor(30, 30, 30)

    border = doc.add_paragraph()
    border.paragraph_format.space_before = Pt(0)
    border.paragraph_format.space_after = Pt(4)
    run2 = border.add_run("─" * 60)
    run2.font.size = Pt(8)
    run2.font.color.rgb = RGBColor(232, 69, 69)


def generate_docx(cv_data) -> str:
    """
    Génère un fichier DOCX structuré à partir d'un objet CVData.
    Retourne le chemin vers le fichier temporaire créé.
    """
    doc = Document()

    # ── Marges ───────────────────────────────────────────────
    for section in doc.sections:
        section.top_margin    = Cm(1.8)
        section.bottom_margin = Cm(1.8)
        section.left_margin   = Cm(2.0)
        section.right_margin  = Cm(2.0)

    # ── Logo ExpertNow ────────────────────────────────────────
    logo_p = doc.add_paragraph()
    logo_p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    logo_run = logo_p.add_run("ExpertNow")
    logo_run.bold = True
    logo_run.font.size = Pt(14)
    logo_run.font.color.rgb = RGBColor(30, 111, 217)

    # ── Nom & titre ───────────────────────────────────────────
    name_p = doc.add_paragraph()
    name_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    name_run = name_p.add_run(f"{cv_data.prenom} {cv_data.nom}".strip())
    name_run.bold = True
    name_run.font.size = Pt(20)

    title_p = doc.add_paragraph()
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_run = title_p.add_run(cv_data.titre or "")
    title_run.font.size = Pt(12)
    title_run.font.color.rgb = RGBColor(80, 80, 80)

    if cv_data.email or cv_data.telephone:
        contact_p = doc.add_paragraph()
        contact_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        contact_run = contact_p.add_run(f"{cv_data.email}  |  {cv_data.telephone}".strip(" | "))
        contact_run.font.size = Pt(9)
        contact_run.font.color.rgb = RGBColor(130, 130, 130)
        contact_run.italic = True

    # ── Accroche ─────────────────────────────────────────────
    if cv_data.accroche:
        add_section_title(doc, "Profil")
        p = doc.add_paragraph(cv_data.accroche)
        p.paragraph_format.space_after = Pt(6)

    # ── Expériences ───────────────────────────────────────────
    if cv_data.experiences:
        add_section_title(doc, "Expériences Professionnelles")
        for exp in cv_data.experiences:
            p = doc.add_paragraph()
            run = p.add_run(f"{exp.poste} — {exp.entreprise}")
            run.bold = True
            run.font.size = Pt(10)

            date_p = doc.add_paragraph(f"{exp.date_debut} → {exp.date_fin}")
            date_p.paragraph_format.space_before = Pt(0)
            date_run = date_p.runs[0]
            date_run.italic = True
            date_run.font.size = Pt(9)
            date_run.font.color.rgb = RGBColor(120, 120, 120)

            for mission in exp.missions:
                bull = doc.add_paragraph(style="List Bullet")
                bull.add_run(mission).font.size = Pt(9)
                bull.paragraph_format.space_before = Pt(0)

    # ── Formations ────────────────────────────────────────────
    if cv_data.formations:
        add_section_title(doc, "Formations")
        for form in cv_data.formations:
            p = doc.add_paragraph()
            run = p.add_run(form.diplome)
            run.bold = True
            run.font.size = Pt(10)

            sub = doc.add_paragraph(f"{form.etablissement}  |  {form.date_debut} – {form.date_fin}")
            sub.paragraph_format.space_before = Pt(0)
            sub_run = sub.runs[0]
            sub_run.italic = True
            sub_run.font.size = Pt(9)
            sub_run.font.color.rgb = RGBColor(120, 120, 120)

    # ── Compétences ───────────────────────────────────────────
    if cv_data.competences_techniques:
        add_section_title(doc, "Compétences Techniques")
        p = doc.add_paragraph("  •  ".join(cv_data.competences_techniques))
        p.paragraph_format.space_after = Pt(4)

    if cv_data.competences_humaines:
        add_section_title(doc, "Compétences Humaines")
        doc.add_paragraph("  •  ".join(cv_data.competences_humaines))

    # ── Sauvegarde ────────────────────────────────────────────
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".docx")
    doc.save(tmp.name)
    return tmp.name
