import { apiFetch } from './fetch';

export interface IngestResponse {
  success: boolean;
  message: string;
}

export function ingestPdf(url: string, userId: string, token: string | null) {
  return apiFetch<IngestResponse>('/api/rag/ingest', {
    method: 'POST',
    token,
    body: JSON.stringify({ url, userId }),
  });
}

export function getChatStreamUrl(userId: string, apiKey: string, query: string) {
  const base = import.meta.env.VITE_API_URL || '';
  const encoded = encodeURIComponent(query);
  return `${base}/api/rag/chat/${userId}/${apiKey}?query=${encoded}`;
}
