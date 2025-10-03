# Next.js 15 Migration Notes

## ✅ Params Promise Migration (COMPLETED)

In Next.js 15, `params` in both page components and API routes are now Promises and must be unwrapped.

### Changes Made

#### 1. Profile Page Component

**File:** `app/(main)/profile/[userId]/page.tsx`

**Before:**

```typescript
export default function ProfilePage({
  params,
}: {
  params: { userId: string };
}) {
  // Direct access
  const userId = params.userId;

  useEffect(() => {
    loadProfile();
  }, [params.userId]);
}
```

**After:**

```typescript
import { use } from "react";

export default function ProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  // Unwrap with React.use()
  const { userId } = use(params);

  useEffect(() => {
    loadProfile();
  }, [userId]);
}
```

#### 2. API Routes

**File:** `app/api/profile/[userId]/route.ts`

**Before:**

```typescript
export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  const { userId } = params;
  // ...
}
```

**After:**

```typescript
export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;
  // ...
}
```

### Key Differences

| Context           | Method         | Import Required               |
| ----------------- | -------------- | ----------------------------- |
| Client Components | `use(params)`  | `import { use } from "react"` |
| Server Components | `await params` | None                          |
| API Routes        | `await params` | None                          |

### Migration Checklist

- [x] `app/(main)/profile/[userId]/page.tsx` - Use `React.use()`
- [x] `app/api/profile/[userId]/route.ts` - Use `await`
- [ ] Any other dynamic routes (if added in future)

### Why This Change?

Next.js 15 made `params` asynchronous to:

1. Support streaming and progressive rendering
2. Enable better server-side data fetching
3. Prepare for future React features
4. Improve performance with parallel data fetching

### Testing

After migration, verify:

- ✅ Profile pages load correctly
- ✅ Profile editing works
- ✅ Avatar upload functions
- ✅ Photo gallery works
- ✅ No console warnings about params

### Common Errors

**Error:**

```
A param property was accessed directly with `params.userId`.
`params` is now a Promise and should be unwrapped with
`React.use()` before accessing properties.
```

**Solution:**

- In client components: `const { userId } = use(params)`
- In server components/routes: `const { userId } = await params`

### References

- [Next.js 15 Upgrade Guide](https://nextjs.org/docs/app/building-your-application/upgrading/version-15)
- [React `use()` Hook](https://react.dev/reference/react/use)

---

**Status:** ✅ All params migrations complete
**Date:** October 1, 2025
**Next.js Version:** 15.x





