import cv from "../../content/cv.json";

// "Nayaab Khan" → "Nayaab-Khan-CV.pdf". Shared by the download button and the PDF route.
const name = ((cv as { intro?: { name?: string } }).intro?.name ?? "CV").trim();
export const pdfFileName = `${name.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")}-CV.pdf`;
export const pdfPath = `/${pdfFileName}`;
