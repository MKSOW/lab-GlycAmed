# GlycAmed

Suivi simple et communautaire des **consommations** (sucre, caféine, calories) avec un **dashboard public**, une **authentification JWT**, et une **UX mobile-first** (QR de partage, menu burger, bouton Connexion mobile, etc.).

- **Démo (Front)** : https://glycamed.onrender.com  
- **API (Back)** : `https://lab-glycamed-backend.onrender.com`

---

## ✨ Fonctionnalités

- **Dashboard public** (accessible sans connexion)  
  - Jauges Sucre/Caféine, calories indicatives  
  - Statistiques du jour (contributions, produit & lieu les plus fréquents)  
  - Liste des **dernières contributions** (masque “Tout voir” si non connecté)  
  - **QR code** sur desktop pour ouvrir rapidement le site sur mobile
- **Navigation responsive**
  - **Navbar** : liens masqués si non connecté, bouton **Connexion** visible sur mobile entre le logo et le burger  
  - **Menu burger** : liens principaux + **Partager** (mobile seulement) + bouton **Déconnexion** en rouge en bas
- **Authentification JWT** (login / register / me)  
  - Persistance token (localStorage) & hydratation automatique au boot
- **Ajouter une consommation** via code-barres (OpenFoodFacts côté back)
- **Historique utilisateur**, **Statistiques** semaine/mois (auth requise)
- **Profil**  
  - **Lecture seule** par défaut  
  - Bouton **Modifier** → mode édition (Prénom/Nom/Email + mot de passe optionnel)
- **CORS** robuste (Render/Proxy TLS)
- **Déploiement Render** (Front = Static Site, Back = Web Service)

---

## 🏗️ Architecture

```
lab-GlycAmed/
├─ backend/                 # Node + Express + MongoDB (Mongoose)
│  ├─ src/
│  │  ├─ index.ts
│  │  ├─ config/db.ts
│  │  ├─ controllers/
│  │  ├─ models/
│  │  └─ routes/
│  ├─ package.json
│  └─ tsconfig.json
│
└─ frontend/                # React + Vite + Tailwind + Zustand
   ├─ src/
   │  ├─ app/routes.tsx
   │  ├─ features/
   │  │  ├─ auth/
   │  │  ├─ dashboard/
   │  │  ├─ profile/
   │  │  └─ share/
   │  ├─ components/
   │  └─ lib/
   ├─ index.html
   ├─ package.json
   └─ tailwind.config.ts
```

---

## 🔌 API – Endpoints principaux

| Méthode | Route                           | Auth | Description |
|--------:|---------------------------------|:----:|-------------|
| POST    | `/api/auth/register`            |  ❌  | Créer un compte |
| POST    | `/api/auth/login`               |  ❌  | Connexion |
| GET     | `/api/auth/me`                  |  ✅  | Infos du user |
| GET     | `/api/public/summary/today`     |  ❌  | Dashboard public |
| GET     | `/api/conso/summary/today`      |  ✅  | Dashboard user |
| GET     | `/api/conso/summary/week`       |  ✅  | Stats semaine |
| GET     | `/api/conso/summary/month`      |  ✅  | Stats mois |
| GET     | `/api/conso/ByUser`             |  ✅  | Historique |
| POST    | `/api/conso`                    |  ✅  | Ajouter conso |
| GET     | `/healthz`                      |  ❌  | Healthcheck |

---

## ⚙️ Variables d’environnement

### Backend
```env
PORT=3000
MONGO_URI=mongodb+srv://...
JWT_SECRET=changeme_really_secret
CORS_ORIGINS=https://glycamed.onrender.com,http://localhost:5173
```

### Frontend
```env
VITE_API_BASE_URL=https://lab-glycamed-backend.onrender.com
VITE_MOCK=0
```

---

## 🧑‍💻 Lancer en local

### Backend
```bash
cd backend
npm ci
npm run dev
```

### Frontend
```bash
cd frontend
npm ci
npm run dev
```

---

## 🚀 Déploiement sur Render

### Backend (Web Service)
- **Build Command** : `npm ci && npm run build`
- **Start Command** : `node dist/index.js`
- **Env Vars** : voir section Backend `.env`

### Frontend (Static Site)
- **Build Command** : `npm ci && npm run build`
- **Publish Directory** : `dist`
- **Env Var** : `VITE_API_BASE_URL` pointant vers ton backend Render

---

## 🧭 UX / Comportements clés

- **Navbar** :  
  - Desktop : liens visibles si connecté, bouton **Déconnexion** rouge  
  - Mobile : bouton **Connexion** entre logo et burger  
- **Dashboard** : public par défaut, QR code desktop  
- **Profil** : lecture seule, bouton “Modifier” active l’édition

---

## 📄 Licence

Projet pédagogique – libre réutilisation pour démonstration/portfolio.