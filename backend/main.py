from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import os

from services.pdf_parser import extract_text_from_pdf
from services.ai_parser import parse_cv_with_gemini
from services.pdf_generator import generate_pdf
from services.docx_generator import generate_docx

app = FastAPI(title="CV Builder API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Modèles Pydantic ────────────────────────────────────────

class Experience(BaseModel):
    entreprise: str
    poste: str
    date_debut: str
    date_fin: str
    missions: List[str]

class Formation(BaseModel):
    diplome: str
    etablissement: str
    date_debut: str
    date_fin: str

class CVData(BaseModel):
    prenom: str
    nom: str
    titre: str
    email: Optional[str] = ""
    telephone: Optional[str] = ""
    accroche: Optional[str] = ""
    experiences: List[Experience] = []
    formations: List[Formation] = []
    competences_techniques: List[str] = []
    competences_humaines: List[str] = []

class MatchRequest(BaseModel):
    cv_text: str
    job_description: str

# ── Endpoints ───────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "CV Builder API is running"}


@app.post("/api/import-pdf", response_model=CVData)
async def import_pdf(file: UploadFile = File(...)):
    """
    Reçoit un PDF, extrait le texte, envoie à Gemini,
    retourne un objet CVData structuré.
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Seuls les fichiers PDF sont acceptés.")

    content = await file.read()
    raw_text = extract_text_from_pdf(content)

    if not raw_text.strip():
        raise HTTPException(status_code=422, detail="Impossible d'extraire le texte du PDF.")

    cv_data = parse_cv_with_gemini(raw_text)
    return cv_data


@app.post("/api/export/pdf")
async def export_pdf(cv: CVData):
    """Génère un PDF à partir des données du CV."""
    filepath = generate_pdf(cv)
    return FileResponse(
        filepath,
        media_type="application/pdf",
        filename=f"{cv.prenom}_{cv.nom}_CV.pdf"
    )


@app.post("/api/export/docx")
async def export_docx(cv: CVData):
    """Génère un fichier DOCX à partir des données du CV."""
    filepath = generate_docx(cv)
    return FileResponse(
        filepath,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        filename=f"{cv.prenom}_{cv.nom}_CV.docx"
    )


@app.post("/api/match")
async def match_cv(data: MatchRequest):
    """
    Compare un CV à une offre d'emploi via Gemini
    et retourne un score + analyse détaillée.
    """
    from services.ai_parser import analyze_match
    result = analyze_match(data.cv_text, data.job_description)
    return result


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
