
import { useState, useRef, useEffect } from "react";

import { uploadPDF } from "../services/pdfService";
import { validatePDF } from "../utils/fileValidation";

export function usePDF() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedDocument, setUploadedDocument] =
    useState(null);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");

  const controllerRef = useRef(null);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  async function handleFileSelect(file) {
    if (file) {
      const validationError = validatePDF(file);

      if (validationError) {
        setUploadError(validationError);
        return;
      }
    }

    controllerRef.current?.abort();

    setSelectedFile(file);
    setUploadedDocument(null);
    setUploadProgress(0);
    setUploadError("");
    setIsUploading(false);

    if (!file) return;

    const controller = new AbortController();
    controllerRef.current = controller;

    setIsUploading(true);

    try {
      const document = await uploadPDF(
        file,

        (progress) => {
          if (controllerRef.current === controller) {
            setUploadProgress(progress);
          }
        },

        controller.signal
      );

      if (controllerRef.current !== controller) {
        return;
      }

      setUploadedDocument(document);
      setUploadProgress(100);

    } catch (error) {
      if (
        controllerRef.current === controller &&
        !controller.signal.aborted
      ) {
        setUploadError(
          error.message || "PDF upload failed."
        );
      }

    } finally {
      if (controllerRef.current === controller) {
        setIsUploading(false);
      }
    }
  }

  return {
    selectedFile,
    uploadedDocument,
    isUploading,
    uploadProgress,
    uploadError,
    handleFileSelect
  };
}
