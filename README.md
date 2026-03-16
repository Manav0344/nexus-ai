# 🤖 NexusAI v2.0 — Full-Stack AI Chat Application

-- Live Demo -- https://nexus-ai-manav0344s-projects.vercel.app
A production-ready ChatGPT/Claude-style AI assistant with ALL features.

---

## ✨ Complete Feature List

### 💬 Chat Features
- Real-time streaming AI responses
- Create, rename, delete, pin chats
- Archive chats
- Folder organization
- Tags for chats
- Search chats
- Regenerate last response
- Message reactions (👍 👎 ❤️ ⭐ 😂)
- Share chats publicly via link
- Export chat as ZIP (HTML + JSON)
- Export ALL chats as ZIP

### 🤖 AI Capabilities
- Answer any question
- Generate code in any language
- Debug & explain code
- Write emails, essays, stories
- Translate languages
- Summarize text
- Solve math & programming problems
- Custom system prompts per chat

### 🛠️ AI Tools
- Code Generator
- Code Debugger
- Code Explainer
- Text Summarizer
- Image Generator (requires OpenAI)
- File Analyzer (PDF, TXT, code files)

### ⚙️ Settings & Preferences
- Dark / Light mode
- Custom system prompt
- Default AI model selection
- Font size (small/medium/large)
- Compact mode
- Timestamps toggle
- Send on Enter toggle
- Saved prompt library
- Usage statistics
- Change password
- Delete account

### 🔐 Authentication
- JWT-based signup/login
- Secure bcrypt password hashing
- Protected routes
- Token auto-refresh

### 👑 Admin Dashboard
- View all users
- Usage statistics
- Suspend/activate users
- Promote to admin
- Delete users
- Recent signups

### 🌐 Sharing
- Share any chat with a public link
- Beautiful shared chat viewer
- CTA to sign up on shared pages

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Configure Environment
```bash
cd backend
cp .env.example .env
# Edit .env with your values
```

### 3. Run Development
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

Open: **http://localhost:5173**

---

## 🔑 Required API Keys

| Key | Where to Get | Cost |
|-----|-------------|------|
| `GROQ_API_KEY` | https://console.groq.com | FREE |
| `MONGODB_URI` | https://cloud.mongodb.com | FREE |
| `JWT_SECRET` | Generate yourself | FREE |

---

## 🌐 Deployment

### Frontend → Vercel
1. Push to GitHub
2. Import in Vercel
3. Set `VITE_API_URL` to your backend URL
4. Deploy

### Backend → Render
1. Push to GitHub
2. Create Web Service on Render
3. Set all env variables
4. Deploy

### Database → MongoDB Atlas
1. Create free cluster
2. Whitelist IP: 0.0.0.0/0
3. Copy connection string to `MONGODB_URI`

---

## 📄 License
MIT
