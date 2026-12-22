import os
import tempfile
from fpdf import FPDF


class CVPdf(FPDF):
    """Classe FPDF personnalisée avec header et footer ExpertNow."""

    def header(self):
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(30, 111, 217)
        self.cell(0, 8, "ExpertNow", align="R")
        self.ln(4)
        self.set_draw_color(220, 220, 220)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(4)

    def footer(self):
        self.set_y(-15)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(150, 150, 150)
        self.cell(0, 10, f"Page {self.page_no()}", align="C")

    def section_title(self, title: str):
        self.ln(4)
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(30, 30, 30)
        self.cell(0, 7, title.upper(), ln=True)
        self.set_draw_color(232, 69, 69)
        self.set_line_width(0.5)
        self.line(10, self.get_y(), 200, self.get_y())
        self.set_line_width(0.2)
        self.ln(3)

    def body_text(self, text: str, bold: bool = False):
        style = "B" if bold else ""
        self.set_font("Helvetica", style, 10)
        self.set_text_color(50, 50, 50)
        self.multi_cell(0, 5, text)

    def muted_text(self, text: str):
        self.set_font("Helvetica", "I", 9)
        self.set_text_color(120, 120, 120)
        self.cell(0, 5, text, ln=True)

    def bullet(self, text: str):
        self.set_font("Helvetica", "", 9)
        self.set_text_color(60, 60, 60)
        self.cell(5)
        self.multi_cell(0, 5, f"• {text}")


def generate_pdf(cv_data) -> str:
    """
    Génère un PDF formaté à partir d'un objet CVData.
    Retourne le chemin vers le fichier temporaire créé.
    """
    pdf = CVPdf()
    pdf.add_page()
    pdf.set_auto_page_break(auto=True, margin=15)

    # ── En-tête candidat ──────────────────────────────────────
    pdf.set_font("Helvetica", "B", 18)
    pdf.set_text_color(20, 20, 20)
    full_name = f"{cv_data.prenom} {cv_data.nom}".strip() or "Nom Prénom"
    pdf.cell(0, 10, full_name, align="C", ln=True)

    pdf.set_font("Helvetica", "", 12)
    pdf.set_text_color(80, 80, 80)
    pdf.cell(0, 6, cv_data.titre or "Titre du poste", align="C", ln=True)

    if cv_data.email or cv_data.telephone:
        pdf.set_font("Helvetica", "I", 9)
        pdf.set_text_color(130, 130, 130)
        contact = f"{cv_data.email}  |  {cv_data.telephone}".strip(" | ")
        pdf.cell(0, 5, contact, align="C", ln=True)

    pdf.ln(4)

    # ── Accroche ─────────────────────────────────────────────
    if cv_data.accroche:
        pdf.section_title("Profil")
        pdf.body_text(cv_data.accroche)

    # ── Expériences ───────────────────────────────────────────
    if cv_data.experiences:
        pdf.section_title("Expériences Professionnelles")
        for exp in cv_data.experiences:
            pdf.set_font("Helvetica", "B", 10)
            pdf.set_text_color(30, 30, 30)
            pdf.cell(0, 6, f"{exp.poste} — {exp.entreprise}", ln=True)
            pdf.muted_text(f"{exp.date_debut} → {exp.date_fin}")
            for mission in exp.missions:
                pdf.bullet(mission)
            pdf.ln(2)

    # ── Formations ────────────────────────────────────────────
    if cv_data.formations:
        pdf.section_title("Formations")
        for form in cv_data.formations:
            pdf.set_font("Helvetica", "B", 10)
            pdf.set_text_color(30, 30, 30)
            pdf.cell(0, 6, form.diplome, ln=True)
            pdf.muted_text(f"{form.etablissement}  |  {form.date_debut} – {form.date_fin}")
            pdf.ln(1)

    # ── Compétences ───────────────────────────────────────────
    if cv_data.competences_techniques:
        pdf.section_title("Compétences Techniques")
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(50, 50, 50)
        pdf.multi_cell(0, 5, "  •  ".join(cv_data.competences_techniques))

    if cv_data.competences_humaines:
        pdf.section_title("Compétences Humaines")
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(50, 50, 50)
        pdf.multi_cell(0, 5, "  •  ".join(cv_data.competences_humaines))

    # ── Sauvegarde ────────────────────────────────────────────
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".pdf")
    pdf.output(tmp.name)
    return tmp.name
