
import { useRef, useState } from "react";

import {
  CloudUpload,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from "lucide-react";

import { validatePDF } from "../utils/fileValidation";

function PDFUploader({
  selectedFile,
  onFileSelect,
  uploadedDocument,
  isUploading,
  uploadProgress,
  uploadError
}) {
  const inputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  function handleFile(file) {
    if (!file) return;

    const validationError = validatePDF(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    onFileSelect(file);
  }

  function handleInputChange(event) {
    handleFile(event.target.files[0]);
    event.target.value = "";
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);

    if (event.dataTransfer.files.length !== 1) {
      setError("Please select only one PDF.");
      return;
    }

    handleFile(event.dataTransfer.files[0]);
  }

  function removeFile() {
    onFileSelect(null);
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function openFilePicker() {
    inputRef.current?.click();
  }

  function formatFileSize(bytes) {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  return (
    <div className="pdf-uploader">

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleInputChange}
        hidden
      />

      {!selectedFile ? (

        <button
          type="button"
          className={`pdf-dropzone ${
            isDragging ? "dragging" : ""
          }`}
          onClick={openFilePicker}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <CloudUpload size={34} />

          <strong>Upload PDF</strong>

          <span>Drag and drop or browse</span>

          <small>Maximum file size: 10 MB</small>
        </button>

      ) : (

        <div className="selected-pdf">

          <div className="pdf-file-row">

            <div className="pdf-file-icon">
              <FileText size={24} />
            </div>

            <div className="pdf-file-details">

              <strong title={selectedFile.name}>
                {selectedFile.name}
              </strong>

              <span>
                {formatFileSize(selectedFile.size)}
              </span>

            </div>

            <button
              className="icon-button remove-pdf"
              onClick={removeFile}
              aria-label="Remove PDF"
            >
              <X size={17} />
            </button>

          </div>

          {isUploading && (
            <div className="upload-progress-section">

              <div className="upload-progress-label">
                <span>
                  {uploadProgress === 100
                    ? "Waiting for server..."
                    : "Uploading..."
                  }
                </span>

                <span>{uploadProgress}%</span>
              </div>

              <progress
                className="upload-progress"
                value={uploadProgress}
                max={100}
                aria-label="PDF upload progress"
              />

            </div>
          )}

          {uploadedDocument && (
            <div className="pdf-success">
              <CheckCircle size={15} />
              PDF uploaded successfully
            </div>
          )}

          {uploadError && !isUploading && (
            <button
              className="replace-pdf-button"
              onClick={() => {
                setError("");
                onFileSelect(selectedFile);
              }}
            >
              <RefreshCw size={14} />
              Retry Upload
            </button>
          )}

          <button
            className="replace-pdf-button"
            onClick={openFilePicker}
            disabled={isUploading}
          >
            <RefreshCw size={14} />
            Replace PDF
          </button>

        </div>

      )}

      {(error || uploadError) && (
        <div className="pdf-error" role="alert">
          <AlertCircle size={16} />
          <span>{error || uploadError}</span>
        </div>
      )}

    </div>
  );
}

export default PDFUploader;
