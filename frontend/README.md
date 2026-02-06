# RAG Chatbot SaaS - Frontend

React frontend for the RAG Chatbot SaaS platform.

## Tech Stack

- **React** + TypeScript
- **Tailwind CSS** (v4)
- **Framer Motion** for animations
- **Context API** for auth state
- **Fetch API** (no axios)
- **React Router**

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

In development, the Vite proxy forwards `/api` to `http://localhost:3000`.

For production, set `VITE_API_URL` to your backend URL.

## Embeddable Chatbot Widget

The `ChatbotWidget` component lets your users embed a RAG-powered chatbot in their own apps.

### Usage

```tsx
import { ChatbotWidget } from './components/ChatbotWidget';

<ChatbotWidget
  userId="YOUR_USER_ID"
  apiKey="YOUR_API_KEY"
  apiBaseUrl="https://your-api.com"
  title="Support"
  placeholder="Ask a question..."
  position="bottom-right"
  accentColor="#10b981"
/>
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `userId` | string | required | User ID from dashboard |
| `apiKey` | string | required | API key from dashboard |
| `apiBaseUrl` | string | `''` | Backend API base URL |
| `title` | string | `'Chat'` | Header title |
| `placeholder` | string | `'Ask a question...'` | Input placeholder |
| `position` | `'bottom-right' \| 'bottom-left' \| 'top-right' \| 'top-left'` | `'bottom-right'` | Widget position |
| `accentColor` | string | `'#10b981'` | Accent color (hex) |

Users get their `userId` and `apiKey` from the dashboard after signing up.
