
import api, { getApiError } from "./api";

export async function uploadPDF(
  file,
  onProgress,
  signal
) {
  const formData = new FormData();

  formData.append("file", file);

  try {
    const response = await api.post(
      "/upload-pdf",
      formData,
      {
        signal,

        onUploadProgress: (event) => {
          if (event.total && onProgress) {
            const percentage = Math.round(
              (event.loaded * 100) / event.total
            );

            onProgress(percentage);
          }
        }
      }
    );

    if (!response.data?.document_id) {
      throw new Error("Document ID was not received.");
    }

    return response.data;

  } catch (error) {
    if (error.code === "ERR_CANCELED") {
      throw error;
    }

    if (error.isAxiosError) {
      throw new Error(getApiError(error));
    }

    throw error;
  }
}

export async function extractPDF(documentId) {
  try {
    const response = await api.get(
      `/extract-pdf/${encodeURIComponent(documentId)}`
    );

    return response.data;

  } catch (error) {
    throw new Error(getApiError(error));
  }
}
