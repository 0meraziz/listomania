# Database Setup Guide

## 1. Create a Neon PostgreSQL Database

1. Go to [https://neon.tech](https://neon.tech) and sign up/log in
2. Click "Create Project"
3. Name it "listomania" (or whatever you prefer)
4. Select a region close to you
5. Click "Create Project"

## 2. Get Your Connection String

1. After creating the project, you'll see the connection details
2. Copy the connection string that looks like:
   ```
   postgresql://username:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require
   ```

## 3. Update Your .env File

Replace the placeholder in `.env`:
```
DATABASE_URL="postgresql://username:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"
```

## 4. Set Up Clerk Authentication

1. Go to [https://dashboard.clerk.com](https://dashboard.clerk.com)
2. Create a new application named "Listomania"
3. Enable Google OAuth and Email/Password sign-in methods
4. Copy the API keys and update `.env`:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
   CLERK_SECRET_KEY="sk_test_..."
   ```

## 5. Run Migrations

Once your DATABASE_URL is configured:
```bash
npx prisma migrate dev --name init
```

## 6. (Optional) OpenAI API Key

For AI categorization, get a key from [https://platform.openai.com](https://platform.openai.com):
```
OPENAI_API_KEY="sk-..."
```

---

After completing these steps, run `npm run dev` and visit http://localhost:3000
