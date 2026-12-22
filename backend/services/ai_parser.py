import os
import json
import google.generativeai as genai
from fastapi import HTTPException

# Configure Gemini avec la clé API
genai.configure(api_key=os.environ.get("GEMINI_API_KEY", ""))
model = genai.GenerativeModel("gemini-2.5-flash")


# ── Prompt CV Parsing ────────────────────────────────────────

CV_PARSE_PROMPT = """
Tu es un expert en analyse de CV. Analyse le texte brut suivant extrait d'un CV PDF.
Extrais et structure toutes les informations en JSON valide UNIQUEMENT (aucun texte avant ou après).

Format JSON attendu :
{
  "prenom": "...",
  "nom": "...",
  "titre": "...",
  "email": "...",
  "telephone": "...",
  "accroche": "Résumé professionnel en 2-3 phrases",
  "experiences": [
    {
      "entreprise": "...",
      "poste": "...",
      "date_debut": "MM/AAAA",
      "date_fin": "MM/AAAA ou Présent",
      "missions": ["mission 1", "mission 2", "mission 3"]
    }
  ],
  "formations": [
    {
      "diplome": "...",
      "etablissement": "...",
      "date_debut": "AAAA",
      "date_fin": "AAAA"
    }
  ],
  "competences_techniques": ["Python", "React", "Docker"],
  "competences_humaines": ["Leadership", "Communication"]
}

Règles importantes :
- Anonymise le numéro de téléphone (remplace par "XX XX XX XX XX")
- Si une information est absente, utilise une chaîne vide "" ou liste vide []
- Les missions doivent être des phrases courtes et actionnables
- Réponds UNIQUEMENT avec le JSON, sans markdown ni explication

Texte du CV :
"""


def parse_cv_with_gemini(raw_text: str) -> dict:
    """
    Envoie le texte brut du CV à Gemini et retourne
    un dictionnaire structuré conforme au modèle CVData.
    """
    prompt = CV_PARSE_PROMPT + raw_text

    try:
        response = model.generate_content(prompt)
        json_text = response.text.strip()

        # Nettoyer les éventuels blocs markdown
        json_text = json_text.replace("```json", "").replace("```", "").strip()

        cv_data = json.loads(json_text)
        return cv_data

    except json.JSONDecodeError as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gemini a renvoyé un JSON invalide : {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Erreur Gemini : {str(e)}"
        )


# ── Prompt Job Matching ──────────────────────────────────────

MATCH_PROMPT = """
Tu es un expert RH senior. Compare ce CV à cette offre d'emploi et fournis une analyse détaillée.
Réponds UNIQUEMENT en JSON valide, sans texte avant ou après.

Format JSON attendu :
{
  "score": <entier entre 0 et 100>,
  "recommendation": "PROFIL FORT | PROFIL PARTIEL | PROFIL FAIBLE",
  "matching": ["compétence1", "compétence2"],
  "missing": ["compétence1", "compétence2"],
  "suggestion": "Conseil personnalisé en 2-3 phrases pour améliorer le profil.",
  "note": "Note consultant confidentielle sur le candidat en 2-3 phrases.",
  "hard_skills": [
    {
      "skill": "Nom de la compétence",
      "present": true,
      "commentaire": "Détail court"
    }
  ]
}

CV :
{cv}

OFFRE D'EMPLOI :
{job}
"""


def analyze_match(cv_text: str, job_description: str) -> dict:
    """
    Compare un CV à une offre d'emploi via Gemini.
    Retourne un score et une analyse complète.
    """
    prompt = MATCH_PROMPT.replace("{cv}", cv_text).replace("{job}", job_description)

    try:
        response = model.generate_content(prompt)
        json_text = response.text.strip()
        json_text = json_text.replace("```json", "").replace("```", "").strip()
        result = json.loads(json_text)
        return result

    except json.JSONDecodeError as e:
        raise HTTPException(
            status_code=500,
            detail=f"Réponse Gemini invalide : {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Erreur lors du matching : {str(e)}"
        )
