# Innerlight

A privacy-first mental health companion app. Your Aura reflects how you feel — and meets you exactly there.

Self-hosted. See [Deploying to VPS](#deploying-to-vps) to run your own instance.

---

## What It Is

Innerlight is a personal wellness companion built for people managing depression, anxiety, or emotional overwhelm. It gives you a quiet, private space to check in with yourself, process your thoughts, and understand your patterns — without gamification, social pressure, or clinical jargon.

---

## Features

| Feature | Description |
|---|---|
| **Aura dashboard** | Mood-driven orb that shifts color and greeting based on how you feel today |
| **Daily check-in** | 5 mood states + optional private note (280 chars). Immutable logs preserve history |
| **Thought vent** | Free-write with guided prompts. Keep quietly or release — released content is deleted at DB layer via trigger |
| **Emotional jar** | Log micro-emotions throughout the day. 20 chips across 5 mood groups. Jar fills and color-blends |
| **Self-dialogue** | Named-voice conversation sessions. Me on left, others on right. Multi-participant supported |
| **Gentle goals** | Low-pressure daily tasks. No streaks, no scores. Completion checkboxes only |
| **Streak-aware affirmations** | Dashboard greeting and nudge change after 3/5/7 consecutive low-mood days |
| **History + chart** | SVG mood trend (7d/30d toggle). Check-in list + vent list with delete/release/share |
| **Export report** | Full PDF-ready report: chart, mood frequency, top emotions, check-ins, vents. One button → browser print |
| **Crisis resources** | Surfaces 988 Lifeline, Crisis Text Line, findahelpline.com on misty check-ins and 2+ distressed jar emotions |
| **Settings** | Display name + avatar emoji. Shown on dashboard top-right pill |
| **Forgot password** | Email reset link via Resend (1-hour token, single use, invalidates all sessions) |
| **Public landing page** | About, Features, Who it's for, Benefits, FAQ — sticky nav with mobile hamburger |

---

## Ethical Data Handling

### What we collect

| Data | Purpose | Retention |
|---|---|---|
| Username, name, email | Authentication, personalised greetings, password recovery | Until account deletion |
| Password (bcrypt hash, cost 12) | Authentication only — plaintext never stored | Until account deletion |
| Mood logs | Aura rendering, trend chart | User-controlled (deletable) |
| Optional mood note | Personal reflection, max 280 chars | User-controlled |
| Daily goals | Gentle routine support | User-controlled |
| Thought bursts | Private expression — nullified on "release" | User-controlled |
| Emotion entries | Daily emotional jar | User-controlled |
| Dialogue messages | Self-dialogue sessions | User-controlled |

We do not collect: location, device identifiers, behavioural analytics, session recordings, or any biometric data.

### Thought Vent privacy guarantee

When a user chooses "Release", the text is nullified at the database layer by a `BEFORE UPDATE` trigger — not just flagged. The `content` column is set to `NULL` before the row is written. Application code cannot bypass this.

### Crisis escalation policy

Innerlight is a wellness tool, **not a clinical service**. When a user selects "Really struggling" or logs multiple distressed emotions:
1. A warm, non-alarming crisis resources card is surfaced.
2. No alert is sent, no "crisis flag" is logged, no one is notified.

> Innerlight does not diagnose, treat, or provide clinical mental health care. If you are in crisis, please contact a qualified mental health professional or your local emergency services.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, Server Actions) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3 |
| Database | MariaDB 10.11 via `mysql2` |
| Auth | Custom: bcryptjs (cost 12) + httpOnly session cookies |
| Email | Resend |
| Animations | Framer Motion + CSS keyframes |
| Icons | lucide-react |
| Process manager | PM2 |
| Reverse proxy | nginx |

---

## Local Dev

### 1. Install dependencies
```bash
npm install
```

### 2. Set up MariaDB
```sql
CREATE DATABASE innerlight CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'innerlight'@'localhost' IDENTIFIED BY 'your-password';
GRANT ALL PRIVILEGES ON innerlight.* TO 'innerlight'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Run schema + migrations
```bash
mysql -u innerlight -p innerlight < db/schema.sql
mysql -u innerlight -p innerlight < db/add_user_email.sql
mysql -u innerlight -p innerlight < db/add_password_reset_tokens.sql
mysql -u innerlight -p innerlight < db/add_emotion_entries.sql
mysql -u innerlight -p innerlight < db/add_dialogue.sql
```

### 4. Configure environment
```bash
cp .env.local.example .env.local
```

```env
DATABASE_URL=mysql://innerlight:your-password@127.0.0.1:3306/innerlight
SECURE_COOKIE=false
NEXT_TELEMETRY_DISABLED=1
RESEND_API_KEY=your-resend-key
APP_HOST=localhost:3000
```

### 5. Start dev server
```bash
npm run dev
# → http://localhost:3000
```

---

## Deploying to VPS

### Sync + build
```bash
# From local machine:
rsync -avz --delete \
  /path/to/innerlight/ \
  user@your-vps:~/apps/innerlight/

# On VPS:
cd ~/apps/innerlight
npm install mysql2 resend
npm run build
pm2 restart innerlight
```

### If PM2 process is missing
```bash
cd ~/apps/innerlight
pm2 start node_modules/.bin/next --name innerlight --cwd ~/apps/innerlight -- start -p 3001
pm2 save
```

### nginx config (minimal)
```nginx
server {
    listen 80 default_server;
    server_name _;
    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/              # Public auth routes
│   │   ├── login/
│   │   ├── signup/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   ├── (app)/               # Protected routes (session required)
│   │   ├── layout.tsx       # Full session validation
│   │   ├── dashboard/
│   │   ├── checkin/
│   │   ├── goals/
│   │   ├── vent/
│   │   ├── history/
│   │   ├── report/
│   │   ├── dialogue/
│   │   └── settings/
│   ├── api/nudges/
│   ├── layout.tsx
│   └── page.tsx             # Landing page (logged-in → dashboard)
├── components/
│   ├── ui/                  # ComfyButton, ComfyCard, ComfyInput, PasswordInput
│   ├── aura/                # AuraOrb, AuraDashboard, AuraMessage
│   ├── checkin/             # MoodPicker
│   ├── goals/               # AddGoalForm, GoalsList
│   ├── nudges/              # GentleNudge
│   ├── vent/                # ThoughtVent, GuidedInput, ReleaseAnimation, VoiceInput
│   ├── jar/                 # EmotionJar
│   ├── history/             # CheckinHistory, VentHistory, MoodChart, ReportView, HistoryView
│   ├── dialogue/            # DialogueView, DialogueConversation, NewSessionForm
│   ├── settings/            # SettingsView
│   ├── landing/             # LandingPage
│   └── layout/              # NavBar
├── hooks/
│   └── useVoiceInput.ts
├── lib/
│   ├── actions/             # auth, checkin, goals, vent, jar, history, dialogue, settings
│   ├── auth.ts
│   ├── db.ts
│   ├── aura-config.ts
│   ├── nudges.ts
│   ├── prompts.ts
│   └── utils.ts
├── middleware.ts
└── types/index.ts
db/
├── schema.sql
├── add_user_email.sql
├── add_password_reset_tokens.sql
├── add_emotion_entries.sql
└── add_dialogue.sql
```

---

## Aura States

| State | Mood | Orb Color |
|---|---|---|
| Radiant | Wonderful | Warm peach |
| Calm | Pretty good | Soft teal |
| Neutral | Just okay | Soft lavender |
| Cloudy | A bit low | Muted slate blue |
| Misty | Really struggling | Cool grey |

No harsh reds anywhere in the application.

---

## What's Not Built Yet

- Anonymous thought board (one-liner wall, no usernames, no replies)
- Breathing / grounding exercise screen
- End-of-week reflection prompt
- HTTPS / domain (required for voice input, PWA, push notifications)
- Account deletion

---

## License

MIT.
