# CV Builder — ExpertNow

Application intelligente de génération de CV avec IA (Google Gemini).

---

## Structure du projet

```
cv_builder/
├── backend/
│   ├── main.py                  ← API FastAPI principale
│   ├── requirements.txt         ← Dépendances Python
│   ├── Dockerfile
│   └── services/
│       ├── pdf_parser.py        ← Extraction texte PDF (pypdf)
│       ├── ai_parser.py         ← Parsing & matching IA (Gemini)
│       ├── pdf_generator.py     ← Génération PDF (fpdf2)
│       └── docx_generator.py    ← Génération DOCX (python-docx)
├── frontend/
│   ├── src/app/
│   │   ├── page.js              ← Dashboard
│   │   ├── editor/page.js       ← Éditeur CV (drag & drop)
│   │   └── matcher/page.js      ← Job Matcher IA
│   ├── src/store/cvStore.js     ← État global (Zustand)
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml
```

---

## Installation rapide

### Option A — Docker (recommandé)

```bash
# 1. Copier et remplir le fichier .env
cp backend/.env.example backend/.env
# Ouvrez backend/.env et ajoutez votre clé GEMINI_API_KEY

# 2. Lancer tout le projet
docker compose up --build
```

- Frontend : http://localhost:3000
- Backend API : http://localhost:8000
- Docs API : http://localhost:8000/docs

---

### Option B — Sans Docker

#### Backend Python

```bash
cd backend

# Créer environnement virtuel
python -m venv venv
source venv/bin/activate        # Windows : venv\Scripts\activate

# Installer les dépendances
pip install -r requirements.txt

# Configurer la clé API
cp .env.example .env
# Éditez .env : GEMINI_API_KEY=votre_clé_ici

# Lancer le serveur
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

#### Frontend Next.js

```bash
cd frontend

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev
```

---

## Clé API Gemini

1. Allez sur https://aistudio.google.com/app/apikey
2. Créez une clé API gratuite
3. Ajoutez-la dans `backend/.env` :
   ```
   GEMINI_API_KEY=AIzaSy...
   ```

---

## Endpoints API

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | /api/import-pdf | Import PDF → JSON structuré |
| POST | /api/export/pdf | CVData → fichier PDF |
| POST | /api/export/docx | CVData → fichier DOCX |
| POST | /api/match | CV + offre → score + analyse |

Documentation interactive : http://localhost:8000/docs
