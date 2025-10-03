# 🚀 Vercel Deployment Guide

## Complete step-by-step guide to deploy TravelBerry on Vercel

---

## ✅ Prerequisites

Before deploying, make sure you have:

- [x] GitHub account
- [x] Vercel account (sign up at [vercel.com](https://vercel.com))
- [x] Supabase project with all migrations applied
- [x] Your Supabase credentials ready

---

## 📋 Quick Deployment Steps

### **Option A: Deploy via Vercel Dashboard (Recommended)**

#### **Step 1: Push to GitHub**

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - TravelBerry app"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/travelberry.git
git branch -M main
git push -u origin main
```

#### **Step 2: Import to Vercel**

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **"Import Git Repository"**
3. Select your GitHub repository
4. Click **"Import"**

#### **Step 3: Configure Project**

Vercel will auto-detect Next.js. Just verify:

- **Framework Preset:** Next.js
- **Root Directory:** `./` (leave default)
- **Build Command:** `next build` (auto-detected)
- **Output Directory:** `.next` (auto-detected)
- **Install Command:** `npm install` (auto-detected)

#### **Step 4: Add Environment Variables**

Click **"Environment Variables"** and add:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**Where to find these:**

1. Go to [supabase.com](https://supabase.com)
2. Select your project
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

#### **Step 5: Deploy**

1. Click **"Deploy"**
2. Wait 2-3 minutes
3. ✅ Your app is live!

---

### **Option B: Deploy via Vercel CLI**

#### **Step 1: Install Vercel CLI**

```bash
npm install -g vercel
```

#### **Step 2: Login to Vercel**

```bash
vercel login
```

#### **Step 3: Deploy**

```bash
# From your project directory
cd /Volumes/Fresno/Apps/travelBerry1

# Deploy (production)
vercel --prod
```

#### **Step 4: Add Environment Variables**

```bash
# Add Supabase URL
vercel env add NEXT_PUBLIC_SUPABASE_URL

# Add Supabase Anon Key
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY

# Redeploy with new env vars
vercel --prod
```

---

## 🔐 Environment Variables Setup

### **Required Variables:**

| Variable                        | Description               | Where to Find                           |
| ------------------------------- | ------------------------- | --------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Your Supabase project URL | Supabase → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key           | Supabase → Settings → API → anon public |

### **How to Add in Vercel Dashboard:**

1. Go to your project on Vercel
2. Click **"Settings"**
3. Click **"Environment Variables"**
4. Add each variable:
   - **Name:** Variable name (e.g., `NEXT_PUBLIC_SUPABASE_URL`)
   - **Value:** Your value
   - **Environment:** Select all (Production, Preview, Development)
5. Click **"Save"**

### **Important Notes:**

- ✅ `NEXT_PUBLIC_*` variables are exposed to the browser (this is correct)
- ✅ These are the public keys (safe to use)
- ❌ Never commit `.env.local` to git
- ✅ Add to Vercel environment variables instead

---

## 🌐 Configure Supabase for Production

### **Step 1: Add Vercel Domain to Supabase**

1. Go to [supabase.com](https://supabase.com)
2. Select your project
3. Go to **Authentication** → **URL Configuration**
4. Add your Vercel URLs:

**Site URL:**

```
https://your-app.vercel.app
```

**Redirect URLs (add all):**

```
https://your-app.vercel.app/auth/callback
https://your-app.vercel.app/auth/login
https://your-app.vercel.app/**
```

### **Step 2: Enable Email Confirmations (Optional)**

If using email auth:

1. Go to **Authentication** → **Email Templates**
2. Update redirect URLs to your Vercel domain

### **Step 3: Configure CORS (if needed)**

If you have custom API routes:

1. Go to **API Settings**
2. Add your Vercel domain to allowed origins

---

## 🔄 Continuous Deployment

**Once set up, deployments are automatic:**

- ✅ Push to `main` branch → Deploys to production
- ✅ Push to other branches → Creates preview deployment
- ✅ Pull requests → Automatic preview URLs

### **Manual Redeploy:**

1. Go to Vercel dashboard
2. Select your project
3. Go to **"Deployments"**
4. Click **"⋯"** next to latest deployment
5. Click **"Redeploy"**

---

## 📊 Post-Deployment Checklist

### **Verify Everything Works:**

- [ ] App loads successfully
- [ ] Can sign up / log in
- [ ] Can create posts
- [ ] Can upload images
- [ ] Can add location
- [ ] Can view other users' posts
- [ ] GPS/IP geolocation works
- [ ] Profile pages load
- [ ] Trip pages load
- [ ] Friends system works
- [ ] Image lightbox works
- [ ] Edit post works (within 1 hour)

### **Test Authentication:**

- [ ] Sign up with email
- [ ] Log in
- [ ] Log out
- [ ] Password reset (if enabled)

### **Test Uploads:**

- [ ] Profile avatar upload
- [ ] Post images upload (compression)
- [ ] Trip avatar upload
- [ ] Multiple images (up to 6)

### **Test Geolocation:**

- [ ] GPS location detection
- [ ] IP fallback when GPS fails
- [ ] Manual input
- [ ] Coordinates clickable (Google Maps)

---

## 🐛 Troubleshooting

### **Issue: "Module not found" errors**

**Solution:**

```bash
# Clear .next and node_modules
rm -rf .next node_modules

# Reinstall
npm install

# Redeploy
vercel --prod
```

### **Issue: Environment variables not working**

**Check:**

1. Variables are added in Vercel dashboard
2. Variables start with `NEXT_PUBLIC_`
3. Redeployed after adding variables
4. No typos in variable names

**Fix:**

```bash
# Via CLI
vercel env ls  # List all env vars
vercel env add VARIABLE_NAME  # Add missing var
vercel --prod  # Redeploy
```

### **Issue: "Unauthorized" or Supabase errors**

**Check:**

1. Supabase URL is correct
2. Anon key is correct
3. RLS policies are properly set
4. Vercel domain added to Supabase allowed URLs

**Fix:**

1. Go to Supabase → Settings → API
2. Copy fresh credentials
3. Update in Vercel environment variables
4. Redeploy

### **Issue: Images not loading**

**Check:**

1. Supabase Storage buckets exist
2. RLS policies on storage allow public read
3. Image URLs are correct

**Fix:**

```sql
-- Run in Supabase SQL Editor
-- Check storage buckets
SELECT * FROM storage.buckets;

-- Check RLS policies
SELECT * FROM pg_policies WHERE tablename = 'objects';
```

### **Issue: Geolocation not working on HTTPS**

**This should work automatically!**

- Vercel provides HTTPS by default
- Browser geolocation requires HTTPS (except localhost)
- IP fallback works everywhere

### **Issue: Build fails**

**Common causes:**

1. TypeScript errors
2. Missing dependencies
3. Linting errors

**Fix:**

```bash
# Test locally first
npm run build

# Check for errors
npm run lint

# Fix issues, commit, and push
```

---

## 🔒 Security Best Practices

### **Environment Variables:**

- ✅ Never commit `.env` files
- ✅ Use Vercel's environment variables
- ✅ Rotate keys if accidentally exposed
- ✅ Use different Supabase projects for dev/prod

### **Supabase:**

- ✅ Enable RLS on all tables
- ✅ Test RLS policies thoroughly
- ✅ Use service role key only in secure API routes
- ✅ Never expose service role key to client

### **Authentication:**

- ✅ Enable email confirmation
- ✅ Set up proper redirect URLs
- ✅ Configure rate limiting
- ✅ Monitor auth logs

---

## 📈 Performance Optimization

### **Already Implemented:**

- ✅ Image compression (browser-image-compression)
- ✅ Next.js automatic optimization
- ✅ Lazy loading images
- ✅ Dynamic imports where appropriate

### **Vercel Automatic Features:**

- ✅ Global CDN
- ✅ Edge caching
- ✅ Automatic SSL
- ✅ Compression (gzip/brotli)
- ✅ Image optimization

### **Monitor Performance:**

1. Go to Vercel dashboard
2. Click **"Analytics"** (may require upgrade)
3. Monitor:
   - Page load times
   - Core Web Vitals
   - Error rates

---

## 🌍 Custom Domain (Optional)

### **Add Your Own Domain:**

1. Go to Vercel dashboard
2. Select your project
3. Go to **"Settings"** → **"Domains"**
4. Click **"Add"**
5. Enter your domain (e.g., `travelberry.com`)
6. Follow DNS configuration instructions

### **Update Supabase:**

After adding custom domain:

1. Go to Supabase
2. Update **Site URL** to your custom domain
3. Update **Redirect URLs**

---

## 📱 Mobile App Considerations

If building mobile app later:

### **Expo/React Native:**

- Same Supabase project works
- Use same environment variables
- Configure deep linking

### **iOS/Android Native:**

- Configure OAuth callbacks
- Update Supabase redirect URLs
- Test authentication flow

---

## 🔄 Updating Your App

### **Making Changes:**

```bash
# Make your changes locally
# Test thoroughly

# Commit
git add .
git commit -m "Add new feature"

# Push to deploy
git push origin main
```

### **Vercel Will Automatically:**

1. Detect the push
2. Run build
3. Deploy if successful
4. Rollback if build fails

### **Preview Deployments:**

```bash
# Create a new branch
git checkout -b new-feature

# Make changes
# Push to create preview
git push origin new-feature
```

Vercel creates a preview URL for testing!

---

## 📞 Support

### **Vercel Support:**

- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Community](https://github.com/vercel/next.js/discussions)
- [Vercel Support](https://vercel.com/support)

### **Supabase Support:**

- [Supabase Docs](https://supabase.com/docs)
- [Supabase Community](https://github.com/supabase/supabase/discussions)
- [Supabase Discord](https://discord.supabase.com)

### **Next.js Support:**

- [Next.js Docs](https://nextjs.org/docs)
- [Next.js GitHub](https://github.com/vercel/next.js)

---

## 🎉 Success!

Once deployed, you'll get:

- ✅ Live URL: `https://your-app.vercel.app`
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Automatic deployments
- ✅ Preview deployments
- ✅ Analytics
- ✅ Logs and monitoring

**Your TravelBerry app is now live! 🌍✈️**

---

## 📝 Quick Reference

### **Vercel CLI Commands:**

```bash
vercel                    # Deploy to preview
vercel --prod            # Deploy to production
vercel env ls            # List environment variables
vercel env add VAR_NAME  # Add environment variable
vercel logs              # View deployment logs
vercel domains           # Manage domains
vercel rollback          # Rollback to previous deployment
```

### **Useful Links:**

- **Vercel Dashboard:** https://vercel.com/dashboard
- **Supabase Dashboard:** https://supabase.com/dashboard
- **GitHub Repo:** https://github.com/YOUR_USERNAME/travelberry

---

## 🚀 Ready to Deploy!

Follow the steps above and your app will be live in minutes!

**Need help?** Check the troubleshooting section or reach out for support.

**Happy deploying! 🎉**
