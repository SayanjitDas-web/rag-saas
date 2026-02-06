import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { PDFUpload } from '../components/PDFUpload';
import { PDFList } from '../components/PDFList';
import { ChatbotWidget } from '../components/ChatbotWidget';

export function Dashboard() {
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">
          Welcome, {user?.username}
        </h1>
        <p className="mt-1 text-slate-400">
          Upload PDFs and chat with your documents using AI.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <PDFUpload onUploaded={() => setRefreshKey((k) => k + 1)} />
        <PDFList key={refreshKey} />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="rounded-xl border border-slate-800 bg-slate-900/30 p-6"
      >
        <div className='flex flex-wrap justify-between items-center'>
          <h2 className="mb-2 text-lg font-medium text-slate-100">Embed your chatbot</h2>
          <a href="https://ik.imagekit.io/sayanjit135/ChatbotWidget.tsx" download>
            <button className='mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 cursor-pointer'>download component</button>
          </a>
        </div>
        <p className="mb-4 text-sm text-slate-400">
          Use your API key and User ID to embed the chatbot in your app.
        </p>
        <div className="space-y-3 rounded-lg bg-slate-800/50 p-4 font-mono text-sm">
          <div>
            <span className="text-slate-500">User ID:</span>{' '}
            <code className="text-emerald-400">{user?._id}</code>
          </div>
          <div>
            <span className="text-slate-500">API Key:</span>{' '}
            <code className="break-all text-emerald-400">{user?.apikey}</code>
          </div>
        </div>
        <div className="mt-4 rounded-lg bg-slate-800/30 p-4">
          <p className="mb-2 text-xs text-slate-500">Example usage in your React app:</p>
          <pre className="overflow-x-auto text-xs text-slate-300">
            {`
<ChatbotWidget
  userId="${user?._id ?? 'YOUR_USER_ID'}"
  apiKey="${user?.apikey ?? 'YOUR_API_KEY'}"
  title="Support"
  position="bottom-right"
/>`}
          </pre>
        </div>
        <p className="mt-3 text-sm text-slate-400">
          Credits remaining: <span className="text-emerald-400">{user?.uploadCredit}</span>
        </p>
      </motion.div>

      {user && (
        <ChatbotWidget
          userId={user._id}
          apiKey={user.apikey}
          title="Support"
          position="bottom-right"
        />
      )}
    </motion.div>
  );
}
