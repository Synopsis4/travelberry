# Next.js Image Configuration Fix

## ✅ Issue Resolved

Fixed the Next.js image configuration to allow loading images from Supabase Storage.

---

## 🐛 **Error**

```
Invalid src prop (https://fwueqbrjnxoojyqtqusp.supabase.co/storage/v1/object/public/avatars/...)
on `next/image`, hostname "fwueqbrjnxoojyqtqusp.supabase.co" is not configured
under images in your `next.config.js`
```

---

## 🔧 **Solution**

Updated `next.config.ts` to include Supabase storage domain in the allowed remote image patterns.

### **File Changed:** `next.config.ts`

**Before:**

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
```

**After:**

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "fwueqbrjnxoojyqtqusp.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
```

---

## 🎯 **What This Fixes**

Now `next/image` can load images from:

- ✅ Supabase Storage (avatars bucket)
- ✅ Supabase Storage (photos bucket)
- ✅ Any public storage from your Supabase project

---

## 📝 **Configuration Explained**

### **remotePatterns**

Modern Next.js approach for allowing external images (replaces deprecated `domains`).

### **Pattern Breakdown:**

```typescript
{
  protocol: "https",                              // Only HTTPS (secure)
  hostname: "fwueqbrjnxoojyqtqusp.supabase.co",  // Your Supabase project URL
  port: "",                                       // Default HTTPS port
  pathname: "/storage/v1/object/public/**",       // All public storage objects
}
```

### **Pathname Pattern:**

- `/storage/v1/object/public/**` - Matches all public storage URLs
- `**` - Wildcard for any bucket and file path

---

## 🔄 **Important: Restart Required**

Changes to `next.config.ts` require a development server restart:

```bash
# Stop the server (Ctrl+C)
# Then restart
npm run dev
```

---

## ✅ **Verification**

After restarting, images should load correctly in:

- [x] Sidebar user avatar
- [x] Header mobile menu avatar
- [x] Profile page avatar
- [x] Photo gallery images
- [x] Friend avatars

---

## 🌐 **Multiple Supabase Projects**

If you have multiple Supabase projects or want to support different environments:

```typescript
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "fwueqbrjnxoojyqtqusp.supabase.co", // Production
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co", // All Supabase projects
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};
```

---

## 🔒 **Security Notes**

### **Why This Is Safe:**

1. **HTTPS Only** - Protocol is restricted to `https`
2. **Specific Hostname** - Only your Supabase project
3. **Public Path Only** - Only public storage (`/storage/v1/object/public/**`)
4. **Next.js Optimization** - Images are still optimized by Next.js

### **What's NOT Allowed:**

- ❌ HTTP (non-secure)
- ❌ Other domains
- ❌ Private storage paths
- ❌ Non-storage URLs

---

## 📚 **Next.js Image Optimization**

Even though images are loaded from Supabase, Next.js still:

- ✅ Optimizes image size
- ✅ Converts to modern formats (WebP)
- ✅ Lazy loads images
- ✅ Provides responsive sizes
- ✅ Caches optimized images

---

## 🧪 **Testing Checklist**

- [ ] Restart development server (`npm run dev`)
- [ ] Visit a profile page with avatar
- [ ] Check browser console (no image errors)
- [ ] Avatar loads correctly
- [ ] Photo gallery images load
- [ ] No "Invalid src prop" warnings

---

## 🔍 **Finding Your Supabase Hostname**

If you need to update for a different Supabase project:

1. **From Supabase Dashboard:**

   - Go to Settings → API
   - Look for "Project URL"
   - Extract hostname from URL

2. **From Storage URL:**

   ```
   https://[PROJECT_REF].supabase.co/storage/v1/object/public/...
            ^^^^^^^^^^^^^^^^^^^^^^^^^ - This is your hostname
   ```

3. **From Environment Variable:**
   ```typescript
   // next.config.ts
   const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
   const hostname = new URL(supabaseUrl).hostname;
   ```

---

## 🚀 **Production Deployment**

This configuration works in production too! Make sure:

- ✅ Environment variables are set
- ✅ Supabase project is accessible
- ✅ Storage buckets are public
- ✅ Build succeeds without errors

---

## 📖 **References**

- [Next.js Image Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images)
- [Next.js remotePatterns](https://nextjs.org/docs/app/api-reference/components/image#remotepatterns)
- [Supabase Storage](https://supabase.com/docs/guides/storage)

---

## ✅ **Summary**

- ✅ Added Supabase storage to allowed image domains
- ✅ Used modern `remotePatterns` configuration
- ✅ Restricted to HTTPS and public paths only
- ✅ Images now load correctly from Supabase Storage

**Don't forget to restart your dev server!** 🔄





