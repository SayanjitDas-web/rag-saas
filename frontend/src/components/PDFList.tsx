import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getAllPdfs, deletePdf, type Pdf } from '../api/pdf';

export function PDFList() {
  const [pdfs, setPdfs] = useState<Pdf[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();

  const load = async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await getAllPdfs(token);
      setPdfs(res.pdfs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PDFs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [token]);

  const handleDelete = async (fileId: string) => {
    if (!token) return;
    try {
      await deletePdf(fileId, token);
      setPdfs((prev) => prev.filter((p) => p.fileId !== fileId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="rounded-xl border border-slate-800 bg-slate-900/30 p-6"
    >
      <h2 className="mb-4 text-lg font-medium text-slate-100">Your documents</h2>
      {error && (
        <p className="mb-4 text-sm text-red-400">{error}</p>
      )}
      {pdfs.length === 0 ? (
        <p className="text-slate-400">No documents yet. Upload a PDF to get started.</p>
      ) : (
        <ul className="space-y-2">
          <AnimatePresence>
            {pdfs.map((pdf) => (
              <motion.li
                key={pdf._id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center justify-between rounded-lg border border-slate-700/50 bg-slate-800/30 px-4 py-3"
              >
                <span className="truncate text-slate-300">{pdf.name}</span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDelete(pdf.fileId)}
                  className="text-sm text-red-400 hover:text-red-300"
                >
                  Delete
                </motion.button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </motion.div>
  );
}
