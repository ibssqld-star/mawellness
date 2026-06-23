# 間 Ma · Wellness

> *間 (Ma) — the Japanese concept of meaningful space and pause.*

A personal health and wellness app inspired by Italian, Mediterranean and Japanese philosophies of living well. Built with React + Vite.

---

## Screens

| Screen | Description |
|--------|-------------|
| **Today** | Daily balance ring, stats, conscious living checklist, habit-breaking tracker with daily quote |
| **Move** | 4 × 10-week workout programs with session logging, set/rep tracking, exercise editing |
| **Nourish** | Calorie & macro tracking, meal diary, water intake, supplements, recipe inspiration |
| **Rest** | Sleep logging, mobility routines with guided player, breathwork sessions with animated orb, thermal therapy protocols |
| **Explore** | Coming soon |

---

## Run locally

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/ma-wellness.git
cd ma-wellness

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev

# 4. Open http://localhost:5173/ma-wellness/
```

---

## Deploy to GitHub Pages

### First time setup

1. Push this repo to GitHub as `ma-wellness`
2. Go to **Settings → Pages**
3. Under *Source*, select **GitHub Actions**
4. Push any commit to `main` — the workflow auto-deploys

Your app will be live at:
```
https://YOUR_USERNAME.github.io/ma-wellness/
```

### If your repo name is different

Edit `vite.config.js` and change:
```js
base: '/ma-wellness/',
// to:
base: '/YOUR_REPO_NAME/',
```

---

## Tech stack

- **React 18** — UI
- **Vite 5** — build tool
- **localStorage** — data persistence (no backend needed)
- **Google Fonts** — Cormorant Garamond + DM Sans
- **GitHub Actions** — CI/CD
- **GitHub Pages** — hosting (free)

---

## Philosophy

> 健食動静和  
> Health · Nourish · Move · Stillness · Harmony

This app draws from:
- 🇯🇵 **Japanese** — *Ma* (間), *Hara hachi bu* (腹八分目), *Chado* (茶道), *Soji* (掃除), *Kaizen*
- 🌊 **Mediterranean** — Seasonal eating, *Riposo*, slow meals, olive oil and sunlight
- 🇮🇹 **Italian** — *La dolce vita*, *Pranzo*, *Dolce far niente*

---

*Built with Ma · Wellness — a Claude project*
