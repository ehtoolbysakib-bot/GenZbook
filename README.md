# 🚀 GenZbook - Full-Stack Social Network Application

**GenZbook** হলো একটি দ্রুতগতির, হালকা এবং আধুনিক ফুল-স্ট্যাক সোশ্যাল মিডিয়া প্ল্যাটফর্ম। এতে রয়েছে রিয়েল-টাইম মেসেঞ্জার, স্টোরি ফিচার, পোস্ট ও কমেন্ট রিঅ্যাকশন, ফ্রেন্ড রিকোয়েস্ট সিস্টেম, মার্কেটপ্লেস এবং একটি শক্তিশালী মাস্টার অ্যাডমিন প্যানেল।

---

## 🛠️ টেকনোলজি স্ট্যাক (Tech Stack)

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons
- **Backend**: Node.js, Express, WebSocket (`ws`), esbuild
- **Database**: MongoDB Atlas with Mongoose ODM
- **Authentication**: JWT & Bcryptjs

---

## 🌐 Render.com-এ Deploy করার সম্পূর্ণ নির্দেশিকা (Step-by-Step)

Render-এ GenZbook ডেপ্লয় করা খুবই সহজ এবং এটি বিনামূল্যে (Free Tier) চালানো সম্ভব। নিচের ধাপগুলো অনুসরণ করুন:

### ধাপ ১: GitHub-এ কোড পুশ করুন (Push Code to GitHub)

1. আপনার প্রোজেক্টটি গিটহাবে একটি নতুন রিপোজিটরিতে (Public বা Private) আপলোড করুন:
```bash
git init
git add .
git commit -m "Initial commit of GenZbook"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/genzbook.git
git push -u origin main
```

---

### ধাপ ২: MongoDB Atlas ডেটাবেস প্রস্তুত রাখুন

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)-এ লগইন করে একটি ফ্রি ক্লাস্টার (M0 Sandbox) তৈরি করুন।
2. **Network Access** ট্যাবে গিয়ে `0.0.0.0/0` (Allow Access from Anywhere) অনুমতি দিন।
3. **Database Access**-এ গিয়ে একজন ডাটাবেস ইউজার ও পাসওয়ার্ড তৈরি করুন।
4. **Connect** -> **Connect your application** থেকে আপনার `MONGODB_URI` সংযোগ স্ট্রিং কপি করুন।

---

### ধাপ ৩: Render.com-এ Web Service তৈরি করুন

1. [Render.com](https://render.com)-এ লগইন করুন এবং ড্যাশবোর্ডে যান।
2. উপরের ডানে **"New +"** বাটনে ক্লিক করে **"Web Service"** সিলেক্ট করুন।
3. **"Build and deploy from a Git repository"** বেছে নিয়ে আপনার GitHub রিপোজিটরিটি (`genzbook`) কানেক্ট করুন।
4. নিচের সেটিংসগুলো হুবহু পূরণ করুন:

| ফিল্ড (Field) | মান (Value) |
|---|---|
| **Name** | `genzbook-app` (অথবা আপনার পছন্দমতো নাম) |
| **Region** | `Singapore (Southeast Asia)` বা `Frankfurt` |
| **Branch** | `main` |
| **Root Directory** | *(ফাঁকা রাখুন)* |
| **Runtime** | `Node` |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm run start` |
| **Instance Type** | `Free` |

---

### ধাপ ৪: Environment Variables (এনভায়রনমেন্ট ভ্যারিয়েবল) যোগ করুন

Render পেজের নিচের দিকে **"Environment Variables"** সেকশনে যান এবং নিচের ভ্যারিয়েবলগুলো যোগ করুন:

| Key | Value (উদাহরণ) | বিবরণ |
|---|---|---|
| `NODE_ENV` | `production` | প্রোডাকশন মোড চালু করতে |
| `MONGODB_URI` | `mongodb+srv://user:password@cluster0.mongodb.net/?retryWrites=true&w=majority` | আপনার MongoDB Atlas ক্লাস্টার ইউআরএল |
| `JWT_SECRET` | `genzbook_secure_jwt_token_secret_key_2026` | ইউজার অথেনটিকেশন টোকেন সিক্রেট |
| `ADMIN_PASSWORD` | `Sakib@7890` | মাস্টার অ্যাডমিন পাসওয়ার্ড |
| `GEMINI_API_KEY` | *(ঐচ্ছিক)* | AI ফিচারের জন্য গুগল জেমিনি এপিআই কি |

---

### ধাপ ৫: Deploy শুরু করুন (Deploy Web Service)

1. নিচে থাকা **"Deploy Web Service"** বাটনে ক্লিক করুন।
2. Render স্বয়ংক্রিয়ভাবে ডিপেনডেন্সি ইনস্টল করবে, ফ্রন্টএন্ড ও ব্যাকএন্ড বিল্ড করবে এবং সার্ভার চালু করবে।
3. বিল্ড শেষ হলে Render আপনাকে একটি লাইভ ইউআরএল প্রদান করবে (যেমন: `https://genzbook-app.onrender.com`)।

---

## 🔐 অ্যাডমিন অ্যাক্সেস ও লগইন তথ্য (Admin Credentials)

- **মাস্টার অ্যাডমিন ইমেইল**: `mdsakibhosen1219@gmail.com`
- **মাস্টার পিন / পাসকোড**: `2580`
- **অ্যাডমিন প্যানেল ইউআরএল**: অ্যাপের মেনু ট্যাব থেকে অথবা অ্যাডমিন লগইন পেজে গিয়ে সরাসরি অ্যাক্সেস করা যাবে।

---

## 💻 লোকাল ডেভেলপমেন্ট (Local Run)

```bash
# ১. ডিপেনডেন্সি ইনস্টল করুন
npm install

# ২. ডেভেলপমেন্ট সার্ভার চালু করুন
npm run dev

# ৩. প্রোডাকশন বিল্ড টেস্ট করুন
npm run build
npm run start
```

---

## 📦 প্রোজেক্ট আর্কিটেকচার

```text
├── server/                 # Express REST API, Mongoose Models, WebSocket
│   ├── models/            # User, Post, Story, Message, Group, Notification
│   ├── routes/            # Auth, Posts, Stories, Admin, Messenger, etc.
│   ├── db.ts              # MongoDB Mongoose Connection
│   └── websocket.ts       # Real-time WebSocket Messaging Hub
├── src/                   # React Frontend App
│   ├── components/        # Profile, PostCard, Messenger, AdminPanel, Header
│   ├── context/           # AppContext (Global State & Actions)
│   ├── services/          # API Client & Real-time WebSockets
│   └── utils/             # Avatar Generator, Date Formatter
├── server.ts              # Single Full-Stack Server Entrypoint
└── package.json           # Scripts & Dependencies
```

🎉 **আপনার GenZbook অ্যাপ্লিকেশনটি এখন সম্পূর্ণ রেডি!**
