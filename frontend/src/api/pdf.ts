import { apiFetch } from './fetch';

export interface Pdf {
  _id: string;
  url: string;
  fileId: string;
  name: string;
  size: number;
  userId: string;
}

export interface PdfListResponse {
  success: boolean;
  pdfs: Pdf[];
}

export function getAllPdfs(token: string | null) {
  return apiFetch<PdfListResponse>('/api/pdf/all', {
    method: 'GET',
    token,
  });
}

export function deletePdf(fileId: string, token: string | null) {
  return apiFetch<{ success: boolean; message: string }>(
    `/api/pdf/delete/${fileId}`,
    {
      method: 'DELETE',
      token,
    }
  );
}
