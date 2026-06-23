# ⚡ SplitEasy

Real-time shared expense splitter with UPI payment support.

## Deploy to Vercel (Step by Step)

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "init spliteasy"
# Create repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/spliteasy.git
git push -u origin main
```

### 2. Import to Vercel
- Go to vercel.com → New Project → Import your GitHub repo
- Framework: Vite (auto-detected)

### 3. Add Environment Variables in Vercel
Before deploying, add these in Vercel → Settings → Environment Variables:

| Key | Value |
|-----|-------|
| `VITE_SUPABASE_URL` | `https://qfwbqzpjzmcqqexncldr.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | your full anon key from Supabase → Settings → API Keys |

### 4. Deploy → Share the URL!
