
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export function validatePDF(file) {
  if (!file) {
    return "Please select a PDF file.";
  }

  if (!file.name.toLowerCase().endsWith(".pdf")) {
    return "Only PDF files are allowed.";
  }

  if (file.size === 0) {
    return "The selected PDF is empty.";
  }

  if (file.size > MAX_FILE_SIZE) {
    return "PDF file size must not exceed 10 MB.";
  }

  return null;
}
