# Quick Start Guide 🚀

Get your TravelBerry social network up and running in 5 minutes!

## Step-by-Step Setup

### 1️⃣ Install Dependencies (1 minute)

```bash
npm install
```

### 2️⃣ Set Up Supabase (2 minutes)

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project" (sign up if needed)
3. Create a new project:
   - Name: `TravelBerry`
   - Database Password: (choose a strong password)
   - Region: (choose closest to you)
4. Wait for setup to complete (~2 minutes)

### 3️⃣ Get Your Supabase Credentials (30 seconds)

1. In your Supabase dashboard, click **Settings** (gear icon)
2. Click **API** in the left sidebar
3. Copy these two values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (long string under "Project API keys")

### 4️⃣ Configure Your App (30 seconds)

Create a file named `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=paste-your-project-url-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=paste-your-anon-key-here
```

### 5️⃣ Set Up Database (1 minute)

1. In Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click **New Query**
3. Open `supabase/migrations/001_initial_schema.sql` from this project
4. Copy ALL the SQL code and paste it into the Supabase SQL Editor
5. Click **Run** (or press Cmd/Ctrl + Enter)
6. You should see "Success. No rows returned"

### 6️⃣ Start Your App! (10 seconds)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

## First Steps

1. Click **Sign Up** to create your account
2. Fill in your details:
   - Email & password
   - Choose a unique username
   - Select your birth date using the calendar
   - Pick your region and gender
3. Click **Create Account**
4. You'll be redirected to your feed!

## What You Just Built ✨

- ✅ Full authentication system (login, signup, logout)
- ✅ User profiles with custom fields
- ✅ Protected routes and pages
- ✅ Beautiful, responsive UI
- ✅ Secure database with Row Level Security
- ✅ Real-time capabilities (ready to use)

## Need Help?

### Common Issues

**"Cannot find module" errors**

```bash
rm -rf node_modules package-lock.json
npm install
```

**"Invalid API key"**

- Double-check your `.env.local` file
- Make sure there are no extra spaces
- Restart the dev server after changing `.env.local`

**Database errors**

- Make sure you ran the SQL migration in Supabase
- Check the SQL Editor for error messages

### Still Stuck?

Check the full `README.md` for detailed documentation and troubleshooting.

## What's Next?

Now that authentication is working, you can add:

- 📝 Posts and feeds
- 👥 Friend system
- 💬 Messaging
- 📸 Photo uploads
- 🗺️ Map integration
- ⭐ Stories feature

Happy coding! 🚀





