# 🚀 Quick Start Guide

## 1️⃣ Install Dependencies

```bash
npm install
```

## 2️⃣ Environment Variables

Create `.env.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxx

# Inngest
INNGEST_SIGNING_KEY=xxx

# API
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
```

## 3️⃣ Database Setup

1. Go to [Supabase](https://supabase.com)
2. Create new project
3. Run `complete-schema.sql` in SQL Editor

## 4️⃣ Start Development

```bash
# Terminal 1: Next.js
npm run dev

# Terminal 2: Inngest (optional)
npm run inngest:dev
```

## 5️⃣ Open Browser

```
http://localhost:3000
```

---

## 📁 Key Files to Check

1. **Database Schema**: `complete-schema.sql`
2. **React Query**: `lib/react-query.ts`
3. **API Routes**: `app/api/[tenant]/`
4. **Components**: `components/`
5. **Hooks**: `hooks/`

---

## 🎯 Next Steps

1. Read [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)
2. Check out example components
3. Configure Inngest for background jobs
4. Deploy to Vercel + Supabase

---

## 🆘 Need Help?

- 📖 Documentation: See README.md
- 🐛 Issues: Check console logs
- 💬 Support: Create GitHub issue

---

**Happy coding! 🎉**
