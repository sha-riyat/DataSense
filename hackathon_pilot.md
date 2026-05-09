# 🚀 HACKATHON — Generative UI Global
## Document de Pilotage Projet — De A à Z

> **6 heures de build · $325 crédits Gemini · Track : Kill the Dashboard**

---

## Table des matières

1. [Vision & Concept Produit](#1-vision--concept-produit)
2. [Architecture Technique](#2-architecture-technique)
3. [Planning 6 Heures — Heure par Heure](#3-planning-6-heures--heure-par-heure)
4. [Prompts & Code Essentiels](#4-prompts--code-essentiels)
5. [Budget Gemini — Optimisation des $325](#5-budget-gemini--optimisation-des-325)
6. [Gestion des Risques](#6-gestion-des-risques)
7. [Préparation Démo & Submission](#7-préparation-démo--submission)
8. [Template README](#8-template-readme)
9. [Checklist Horaire — À Imprimer](#9-checklist-horaire--à-imprimer)

---

## 1. Vision & Concept Produit

### 1.1 L'idée centrale

**Nom du projet : DataSense — The Self-Drawing Dashboard**

L'utilisateur uploade un fichier CSV. Un agent IA (Gemini) l'analyse, comprend sa structure et ses patterns, puis génère dynamiquement les composants UI les plus pertinents : KPI card, bar chart, scatter plot, alerte... Aucun template. Aucune configuration. **L'UI est une conséquence directe de l'analyse.**

> 🎯 **La question-test du hackathon :**
> *"Est-ce que ça aurait été impossible avec un chatbot ?"*
> → **OUI.** Un chatbot affiche du texte. DataSense génère des composants interactifs vivants en temps réel.

### 1.2 La boucle magique

| # | Étape | Ce que voit l'utilisateur |
|---|-------|--------------------------|
| 1 | Upload CSV | Une zone de drag & drop propre |
| 2 | Analyse Gemini | Spinner + log des insights détectés |
| 3 | Décision UI (agent) | *"Je détecte une série temporelle → LineChart"* |
| 4 | Render composants | Les composants apparaissent en streaming |
| 5 | Interaction | L'utilisateur filtre, zoom, interroge en chat |

### 1.3 Pourquoi ce projet gagne

- Incarne parfaitement le thème **Kill the Dashboard** : zéro page pré-construite
- Démo visuelle immédiate : les juges voient l'agent penser et dessiner
- Stack sponsor native : CopilotKit + AG-UI = points bonus
- Scope réaliste en 6h : MVP livrable avec 2–3 composants générés

---

## 2. Architecture Technique

### 2.1 Stack choisie

| Couche | Technologie | Rôle | Pourquoi |
|--------|------------|------|----------|
| Frontend | React + CopilotKit | UI générative + chat | SDK officiel AG-UI du hackathon |
| Agent | LangChain + Gemini | Orchestration + LLM | $325 de crédits disponibles |
| Sandbox code | Daytona | Exécution CSV sécurisée | Évite le code non fiable côté server |
| Backend | FastAPI (Python) | API + bridge agent | Natif LangChain |
| Transport | AG-UI Protocol | Stream agent → UI | Standard du hackathon |

### 2.2 Flux de données

```
CSV upload → FastAPI → Daytona (analyse pandas) → LangChain Agent
  → Gemini (décision UI) → AG-UI stream → CopilotKit → React render
```

> ⚠️ **Pourquoi Daytona ?**
> Daytona crée un container éphémère isolé pour exécuter le code pandas généré par l'agent. Sans ça, exécuter du code arbitraire sur le CSV côté serveur = faille de sécurité critique.
> **Fallback hackathon :** utiliser un backend Python classique avec pandas directement si Daytona ralentit l'intégration.

### 2.3 Comment l'agent décide quels composants générer

L'agent Gemini reçoit le profil du dataset (colonnes, types, cardinalité, valeurs manquantes) et applique ces règles :

| Pattern détecté | Composant généré | Priorité MVP |
|-----------------|-----------------|--------------|
| Colonne date + métrique numérique | LineChart temporel | ⭐ P0 |
| Catégorie + métrique | BarChart | ⭐ P0 |
| Valeurs aberrantes (>3σ) | Alerte rouge | ⭐ P0 |
| Métrique clé unique | KPI Card | ⭐ P0 |
| 2 colonnes numériques | ScatterPlot | 🔴 P1 |
| Distribution | Histogram | 🔴 P1 |

---

## 3. Planning 6 Heures — Heure par Heure

> ⚠️ **Principe directeur :** Ship beats polish. À chaque heure, tu dois avoir quelque chose qui tourne. Si une intégration coûte plus de 30 min, tu passes au fallback.

| Heure | Phase | Livrable attendu | Fallback si bloqué |
|-------|-------|-----------------|-------------------|
| 12h30–13h15 | Setup & Kickoff | Repo créé, env variables OK, Hello World CopilotKit | Template starter kit officiel |
| 13h15–14h00 | Upload + Analyse | CSV upload → profil JSON retourné par backend | Script pandas local sans Daytona |
| 14h00–15h00 | Agent Gemini | Agent reçoit le profil et retourne liste de composants JSON | Prompt simple sans LangChain |
| 15h00–16h00 | Render composants | 2 composants s'affichent depuis la décision agent | Composants hard-codés sur CSV fixe |
| 16h00–16h45 | AG-UI Streaming | Les composants streament progressivement via CopilotKit | Render batch (pas streaming) |
| 16h45–17h30 | Polish + Chat | Chat pour interroger les données, UI propre | Chat basique sans contexte données |
| 17h30–18h00 | Démo + Submission | Vidéo 2 min + README + form soumis | **NON NÉGOCIABLE — deadline 18h** |

### Heure 1 — Setup (12h30)

1. Cloner le starter kit CopilotKit : `npx create-copilotkit-app@latest`
2. Configurer la clé API Gemini (variable `GOOGLE_API_KEY`)
3. Lancer le backend FastAPI : `uvicorn main:app --reload`
4. Vérifier que `/health` retourne 200
5. Pousser sur GitHub — dès maintenant (sauvegarde)

### Heure 2 — Upload & Analyse (13h15)

1. Composant React `DropZone` pour CSV
2. Route `POST /analyze` sur FastAPI
3. Script pandas : détecter types colonnes, stats, outliers
4. Retourner JSON structuré : `{ columns, types, stats, patterns }`
5. Afficher le profil en console — validation visuelle

### Heure 3 — Agent Gemini (14h00)

1. Créer l'agent LangChain avec Gemini 1.5 Pro
2. Système prompt : voir Section 4
3. L'agent retourne JSON : `[{ type: 'BarChart', props: {...} }, ...]`
4. Tester sur 3 CSV différents (ventes, température, finances)
5. Logger les décisions de l'agent pour la démo

---

## 4. Prompts & Code Essentiels

### 4.1 Système Prompt de l'Agent

```
You are a data visualization expert agent. You receive a dataset profile 
(column names, types, statistics, detected patterns) and you decide which 
UI components to render.

Rules:
- Always generate at least one KPI card with the most important metric
- If you detect a date column + numeric column: generate a LineChart
- If you detect categorical + numeric: generate a BarChart
- If any value exceeds 3 standard deviations: generate an Alert component
- Max 4 components to keep the UI clean

Respond ONLY with a JSON array:
[{"type": "KPICard", "props": {"title": "...", "value": ..., "trend": "up"}}, ...]

Never explain. Only JSON.
```

### 4.2 Structure du composant CopilotKit

```tsx
useCopilotAction({
  name: "renderComponent",
  description: "Render a data visualization component",
  parameters: [{
    name: "componentType",
    type: "string",
    enum: ["KPICard", "BarChart", "LineChart", "Alert"]
  }, {
    name: "props",
    type: "object"
  }],
  render: ({ componentType, props }) => (
    <DynamicComponent type={componentType} {...props} />
  )
})
```

### 4.3 Analyse pandas — profil CSV

```python
import pandas as pd
import numpy as np

def analyze_csv(filepath: str) -> dict:
    df = pd.read_csv(filepath)
    profile = {
        "columns": [],
        "patterns": []
    }
    for col in df.columns:
        col_info = {
            "name": col,
            "type": str(df[col].dtype),
            "nulls": int(df[col].isna().sum()),
            "unique": int(df[col].nunique())
        }
        if pd.api.types.is_numeric_dtype(df[col]):
            col_info["stats"] = {
                "mean": float(df[col].mean()),
                "std": float(df[col].std()),
                "min": float(df[col].min()),
                "max": float(df[col].max())
            }
            # Detect outliers
            z_scores = np.abs((df[col] - df[col].mean()) / df[col].std())
            if (z_scores > 3).any():
                profile["patterns"].append(f"outliers_in_{col}")
        elif pd.api.types.is_datetime64_any_dtype(df[col]):
            profile["patterns"].append(f"temporal_{col}")
        profile["columns"].append(col_info)
    return profile
```

### 4.4 CSV de test recommandés

| Fichier | Contenu | Composants attendus | Où trouver |
|---------|---------|--------------------|-----------| 
| `sales_2024.csv` | Date, produit, CA, quantité | LineChart + BarChart + KPI | Kaggle : Superstore Sales |
| `weather.csv` | Date, temp, humi, pression | 3 LineCharts + Alertes | Kaggle : Weather Data |
| `finance.csv` | Ticker, OHLCV | KPI + BarChart + Alerte outlier | Yahoo Finance export |

---

## 5. Budget Gemini — Optimisation des $325

### 5.1 Estimation des coûts

| Opération | Tokens estimés | Coût / appel | Volume 6h | Total |
|-----------|---------------|-------------|-----------|-------|
| Analyse CSV → profil | ~2 000 tokens | ~$0.003 | 50 tests | ~$0.15 |
| Décision UI (agent) | ~1 500 tokens | ~$0.002 | 50 tests | ~$0.10 |
| Chat sur données | ~3 000 tokens | ~$0.005 | 30 tests | ~$0.15 |
| **Total hackathon** | — | — | — | **~$0.40** |

> 💰 **Conclusion budget :** Avec $325 de crédits Gemini, tu peux faire ~800x le hackathon. Le budget n'est pas une contrainte. Mais utilise **Gemini 1.5 Flash** pour les tests, et garde **Flash 2.0 ou Pro** pour la démo finale.

### 5.2 Modèles Gemini recommandés

| Modèle | Usage | Avantage |
|--------|-------|---------|
| `gemini-1.5-flash` | Tests, itérations, analyse CSV | 10x moins cher, très rapide |
| `gemini-1.5-pro` | Démo finale, décisions UI complexes | Meilleure qualité de raisonnement |
| `gemini-2.0-flash` | Si disponible — meilleur des deux | Multimodal natif, vitesse pro |

---

## 6. Gestion des Risques

| Risque | Probabilité | Impact | Mitigation |
|--------|------------|--------|-----------|
| Daytona difficile à intégrer | Haute | ⚠️ Moyen | Fallback : pandas local en FastAPI |
| AG-UI streaming complexe | Moyenne | ⚠️ Moyen | Fallback : render batch non-streamé |
| Agent Gemini répond mal | Faible | 🔴 Haut | JSON schema strict + retry 3x |
| Manque de temps polish | Haute | 🟡 Faible | UI minimaliste acceptée, fonctionnel prime |
| Problème CORS/network | Moyenne | 🔴 Haut | Setup CORS dès Heure 1 |

### Arbre de décision si bloqué

Si tu es bloqué plus de **20 minutes** sur un élément :

1. Passer **immédiatement** au fallback documenté ci-dessus
2. Ne pas debugger à l'infini en hackathon
3. Documenter le blocage dans le README (ça montre la maîtrise technique)
4. Demander de l'aide au mentor disponible

---

## 7. Préparation Démo & Submission

### 7.1 Structure de la vidéo (2 min max)

| Temps | Contenu | Objectif |
|-------|---------|---------|
| 0:00 – 0:20 | *"Voilà un CSV de ventes. Aucune config. J'uploade."* | Poser le contexte, créer l'attente |
| 0:20 – 0:45 | Upload du fichier, l'agent analyse visible à l'écran | Montrer la transparence de l'agent |
| 0:45 – 1:15 | Les composants apparaissent un à un en streaming | **Moment WOW — soigner ça** |
| 1:15 – 1:40 | Interaction : chat *"montre-moi les outliers"* | Prouver l'interactivité |
| 1:40 – 2:00 | *"Ce dashboard n'existait pas il y a 10 secondes"* | Fermer sur le message clé |

### 7.2 Checklist de submission

- [ ] GitHub repo public avec README clair
- [ ] README : problème, solution, stack, instructions lancement
- [ ] Vidéo de démo uploadée (Loom ou YouTube)
- [ ] Formulaire de soumission complété **avant 18h00**
- [ ] CSV de démo inclus dans le repo
- [ ] Variables d'environnement documentées (`.env.example`)

### 7.3 Ce que les juges évaluent

1. **Respect du thème** — Agentic Interface, pas un chatbot
2. **Qualité technique** de l'implémentation
3. **Wow factor** de la démo
4. **Utilisation des protocoles sponsors** (AG-UI, CopilotKit)
5. **Potentiel produit** réel

---

## 8. Template README

```markdown
# DataSense — The Self-Drawing Dashboard

> Upload a CSV. Watch the agent build your dashboard.

## What it does
DataSense analyzes your data and generates the exact visualizations you need —
no templates, no config. The UI is a consequence of the analysis.

## Stack
- **Frontend:** React + CopilotKit (AG-UI)
- **Agent:** LangChain + Gemini 1.5 Pro
- **Backend:** FastAPI + pandas
- **Code sandbox:** Daytona

## Quick start
```bash
cp .env.example .env  # Add GOOGLE_API_KEY
pip install -r requirements.txt
npm install
npm run dev
```

## Demo
[Video link here]

## Hackathon
Built at Generative UI Global Hackathon 2025
```

---

## 9. Checklist Horaire — À Imprimer

> Coche chaque ligne au fur et à mesure. Si tu n'as pas coché un élément après 20 min → fallback immédiat.

| ✓ | Heure | Tâche |
|---|-------|-------|
| ☐ | 12h30 | Repo GitHub créé + push initial |
| ☐ | 12h45 | Backend FastAPI `/health` OK |
| ☐ | 13h00 | Frontend React + CopilotKit lance |
| ☐ | 13h15 | Upload CSV → profil JSON OK |
| ☐ | 13h45 | Agent Gemini décide 2 composants |
| ☐ | 14h15 | BarChart s'affiche avec données réelles |
| ☐ | 14h45 | LineChart s'affiche avec données réelles |
| ☐ | 15h15 | KPI Card + Alerte fonctionnels |
| ☐ | 15h45 | Streaming AG-UI visible (ou fallback batch) |
| ☐ | 16h15 | Chat basique sur les données |
| ☐ | 16h45 | UI polie, CSV de démo prêt |
| ☐ | 17h15 | README complet + `.env.example` |
| ☐ | 17h30 | Vidéo 2 min enregistrée |
| ☐ | 17h45 | Formulaire soumission rempli |
| ☐ | **18h00** | ⭐ **SUBMISSION ENVOYÉE — DEADLINE** |

---

> 🚀 **Mantra du hackathon :**
> *Un prototype qui tourne bat un projet parfait qui ne tourne pas. Chaque composant qui s'affiche est une victoire. Submit avant 18h00, quoi qu'il arrive.*
