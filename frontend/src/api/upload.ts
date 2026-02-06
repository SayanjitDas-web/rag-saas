import { apiFetchFormData } from './fetch';

export interface UploadResponse {
  success: boolean;
  pdf: {
    _id: string;
    url: string;
    fileId: string;
    name: string;
    size: number;
    userId: string;
  };
}

export function uploadPdf(file: File, token: string | null) {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetchFormData<UploadResponse>('/api/upload/pdf', formData, token);
}
