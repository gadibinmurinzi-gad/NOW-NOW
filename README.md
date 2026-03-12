# 🚀 Content Autopilot — AI Video Studio

Generate AI videos, add real voiceovers, and auto-post to TikTok, YouTube & Instagram.

## ✅ What Works Out of the Box
- **ElevenLabs voiceover** — you have this key, it works immediately
- **Script writing** — Claude AI (add key) or demo mode
- **Auto-posting** — via Ayrshare (add key)
- **YouTube monetization tracker** — enter your stats, track progress
- **Revenue estimator** — calculates estimated monthly income

---

## 🔑 API Keys You Need

| Service | Cost | What it does | Link |
|---------|------|--------------|------|
| **ElevenLabs** | Free tier | AI voiceovers ✅ YOU HAVE THIS | elevenlabs.io |
| **Anthropic** | ~$5 credit | Script writing | console.anthropic.com |
| **Ayrshare** | ~$29/mo | Post to TikTok + YouTube + Instagram | ayrshare.com |
| **Google AI** | Free/paid | Video generation (Veo 3) | ai.google.dev |

---

## 🚀 Deploy to Vercel (Free — Recommended)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/content-autopilot.git
git push -u origin main
```

### Step 2: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) → Sign up free
2. Click **New Project** → Import your GitHub repo
3. Click **Environment Variables** and add:
   ```
   ELEVENLABS_API_KEY = your_key_here
   ANTHROPIC_API_KEY  = your_key_here
   AYRSHARE_API_KEY   = your_key_here
   GOOGLE_AI_API_KEY  = your_key_here
   ```
4. Click **Deploy** → your site is live at `yourapp.vercel.app` 🎉

---

## 🌐 Deploy to Netlify (Alternative)

1. Go to [netlify.com](https://netlify.com) → New site from Git
2. Connect your GitHub repo
3. Build command: `npm run build`
4. Publish directory: `.next`
5. Add environment variables in Site settings → Environment variables

---

## 💻 Run Locally

```bash
npm install
cp .env.example .env.local
# Edit .env.local and add your API keys
npm run dev
# Open http://localhost:3000
```

---

## 📁 Project Structure

```
app/
  page.tsx                    ← Main UI (all tabs)
  layout.tsx                  ← Root layout
  globals.css                 ← Styles
  api/
    generate-script/route.ts  ← Claude AI script generation
    generate-voice/route.ts   ← ElevenLabs voice generation ✅
    post-social/route.ts      ← Ayrshare social posting
lib/
  types.ts                    ← TypeScript types
```

---

## 🎯 How It Works

1. **Studio Tab** → Enter your video idea → AI writes script → ElevenLabs generates voiceover → Added to queue
2. **Queue Tab** → Review videos → Post Now to all connected platforms
3. **Platforms Tab** → Connect YouTube, TikTok, Instagram (via Ayrshare)
4. **Analytics Tab** → Track YouTube monetization progress (watch hours + subs)
5. **Settings Tab** → Manage API keys + deployment guide

---

## 💰 Monetization Timeline

- **TikTok Creator Fund**: Need 10,000 followers + 100,000 views in 30 days
- **YouTube Partner Program**: Need 1,000 subscribers + 4,000 watch hours
- **Instagram Reels Bonus**: Need 1,000+ followers + consistent posting

Post 3x/day using autopilot → reach monetization 3-5x faster.
