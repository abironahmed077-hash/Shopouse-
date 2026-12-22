# shopouse — ধাপে ধাপে সেটআপ গাইড

এই প্রজেক্টে আছে: ক্রেতার দোকান (হোম, ক্যাটাগরি, পণ্য, কার্ট, চেকআউট), Facebook/Google লগইন, বিক্রেতার "পণ্য যোগ" পেজ, এবং অ্যাডমিন প্যানেল (`/admin`)।

---

## ১. Supabase প্রজেক্ট বানান

1. [supabase.com](https://supabase.com) এ অ্যাকাউন্ট খুলে **New project** চাপুন। নাম ও পাসওয়ার্ড দিন।
2. প্রজেক্ট তৈরি হলে বাঁ দিকের মেনু থেকে **Project Settings → API** খুলুন।
3. এখান থেকে তিনটি জিনিস কপি করে রাখুন:
   - **Project URL**
   - **anon public** key
   - **service_role** key (এটা গোপন রাখুন, কাউকে দেবেন না)

## ২. SQL ফাইল চালান (Supabase SQL Editor)

বাঁ দিকে **SQL Editor** → **New query** খুলুন।

- **নতুন প্রজেক্ট হলে:** `supabase/schema.sql` ফাইলের পুরোটা কপি করে পেস্ট করুন → **Run** চাপুন।
- **আগে schema.sql চালিয়ে থাকলে:** শুধু `supabase/migration-sellers.sql` ফাইলটা কপি করে পেস্ট করে **Run** চাপুন।

> `schema.sql` ও `migration-sellers.sql` দুটোই একাধিকবার চালালে কোনো সমস্যা হয় না।
> ফাইলের ভেতরে `abdulmajedabir@gmail.com` লেখা আছে। অ্যাডমিন ইমেইল বদলাতে চাইলে সেখানে আপনার Gmail লিখুন (দুই জায়গায়)।

## ৩. লগইন (Facebook ও Google)

**Google:**
1. [console.cloud.google.com](https://console.cloud.google.com) → নতুন প্রজেক্ট → **APIs & Services → OAuth consent screen** → App name ও ইমেইল দিয়ে Save।
2. **Credentials → Create credentials → OAuth client ID** → Application type: **Web application**।
3. **Authorized redirect URIs**-এ Supabase-এর Callback URL বসান (Supabase → Authentication → Providers → Google-এর নিচে লেখা আছে, এটা `https://<project>.supabase.co/auth/v1/callback`)।
4. Client ID ও Client Secret কপি করে Supabase → **Authentication → Providers → Google** চালু করে বসান।

**Facebook:**
1. [developers.facebook.com](https://developers.facebook.com) → **My Apps → Create App** → Consumer/Other।
2. **Add product → Facebook Login → Settings**-এ **Valid OAuth Redirect URIs**-এ Supabase Callback URL বসান।
3. **Settings → Basic** থেকে App ID ও App Secret কপি করে Supabase → **Authentication → Providers → Facebook** চালু করে বসান।
4. অ্যাপটা **Development** মোডে থাকলে শুধু আপনার নিজের অ্যাকাউন্ট লগইন করতে পারবে। বাইরের সবার জন্য অ্যাপ **Live** করুন।

**Redirect allowlist (দুটোর জন্যই জরুরি):** Supabase → **Authentication → URL Configuration**:
- **Site URL:** `http://localhost:3000` (পরে Vercel-এর ডোমেইন)
- **Redirect URLs**-এ যোগ করুন: `http://localhost:3000/auth/callback` এবং `https://<আপনার-ডোমেইন>/auth/callback`

## ৪. নিজের কম্পিউটারে চালানো (ঐচ্ছিক)

1. `.env.example` ফাইলের কপি করে নাম দিন `.env.local`।
2. `.env.local`-এ নিচের মানগুলো বসান:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=anon-key-এখানে
SUPABASE_SERVICE_ROLE_KEY=service-role-key-এখানে
NEXT_PUBLIC_ADMIN_EMAIL=abdulmajedabir@gmail.com
```

3. টার্মিনালে:
```
npm install
npm run dev
```
4. ব্রাউজারে `http://localhost:3000` খুলুন।

## ৫. GitHub-এ আপলোড

1. [github.com](https://github.com) → **New repository** → নাম দিন `shopouse` → **Create repository**।
2. প্রজেক্ট ফোল্ডারে (যেখানে `package.json` আছে) টার্মিনাল খুলে:
```
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/<আপনার-username>/shopouse.git
git push -u origin main
```
> `.env.local` ফাইল `.gitignore`-এ আছে, তাই এটা GitHub-এ যাবে না, এটা ঠিক আছে।
>
> টার্মিনাল না চাইলে: GitHub repository পেজে **uploading an existing file** লিংকে পুরো ফোল্ডারের ভেতরের ফাইলগুলো (`package.json`, `app`, `components` ইত্যাদি) ড্র্যাগ করে দিন, তারপর **Commit changes** চাপুন।

## ৬. Vercel-এ ডেপ্লয়

1. [vercel.com](https://vercel.com) → GitHub দিয়ে লগইন → **Add New → Project**।
2. `shopouse` repository বেছে **Import** চাপুন।
3. **Environment Variables** অংশে নিচের চারটি যোগ করুন:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase-এর Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase-এর anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase-এর service_role key |
| `NEXT_PUBLIC_ADMIN_EMAIL` | `abdulmajedabir@gmail.com` (আপনার Gmail) |

4. **Deploy** চাপুন। কিছুক্ষণ পর একটা লিংক (`https://shopouse-xxx.vercel.app`) পাবেন।
5. Vercel-এর ডোমেইন পেলে Supabase → **Authentication → URL Configuration**-এ সেটা **Site URL** হিসেবে বসান, আর **Redirect URLs**-এ `https://<ডোমেইন>/auth/callback` যোগ করুন।
6. ইন-ব্রাউজারে ভুল কিছু দেখালে Vercel → **Deployments → Logs** দেখুন।

## ৭. অ্যাডমিন প্যানেল

- আপনার Gmail দিয়ে লগইন করলে হেডারে **Admin** বাটন আসবে, অথবা সরাসরি `/admin` খুলুন।
- সেখানে: প্রোডাক্ট যোগ/এডিট/মোছা, অর্ডার দেখা ও স্ট্যাটাস বদলানো, ইউজার, সেটিংস (দোকানের নাম, ফোন, ব্যানার, ক্যাটাগরি)।
- অন্য কেউ `/admin` খুললে তাকে হোমে পাঠানো হবে।

## ৮. নিরাপত্তা

- `SUPABASE_SERVICE_ROLE_KEY` শুধু Vercel-এর Environment Variables-এ থাকবে, কোডে বা GitHub-এ নয়।
- ডাটাবেসের নিয়ম (RLS) `schema.sql`-এ লেখা আছে। অ্যাডমিন ছাড়া কেউ প্রোডাক্ট বদলাতে বা অন্যের অর্ডার দেখতে পারবে না।

## সীমাবদ্ধতা

- অর্ডার হলে স্টক নিজে থেকে কমে না (অ্যাডমিন হাতে আপডেট করবেন)।
- পেমেন্ট নেই, শুধু ক্যাশ অন ডেলিভারি।
- প্রোডাক্ট বদলালে বা মুছলে পুরোনো ছবি Storage-এ থেকে যায়।
