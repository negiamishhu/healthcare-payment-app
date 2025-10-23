"use client";
import React, { useRef, useState } from "react";

type UploadZoneProps = {
  onUpload: (file: File) => Promise<{ success: boolean; message: string } | void>;
};

export default function UploadZone({ onUpload }: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState<string>("");

  const handleFile = async (file: File) => {
    if (!file.name.endsWith(".csv")) {
      setStatus("error");
      setFeedback("Please upload a .csv file only.");
      return;
    }
    setStatus("loading");
    setFileName(file.name);
    setFeedback("");
    try {
      const result = await onUpload(file);
      if (result && result.success) {
        setStatus("success");
        setFeedback(result.message || "Upload successful.");
      } else {
        setStatus("error");
        setFeedback((result && result.message) || "Failed to upload CSV file.");
      }
    } catch (e: unknown) {
      setStatus("error");
      setFeedback(e instanceof Error ? e.message : "An error occurred during upload.");
    }
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center">
      <div
        className={
          "w-full max-w-2xl border-2 border-dashed rounded-xl p-12 bg-white flex flex-col items-center cursor-pointer transition-all duration-300 hover:shadow-lg " +
          (dragActive 
            ? " border-blue-500 bg-blue-50 scale-105 shadow-lg" 
            : status === "success" 
              ? " border-green-400 bg-green-50" 
              : status === "error"
                ? " border-red-400 bg-red-50"
                : " border-gray-300 hover:border-blue-400 hover:bg-blue-50")
        }
        onDragOver={e => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={e => {
          e.preventDefault();
          setDragActive(false);
        }}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        tabIndex={0}
        role="button"
        aria-label="Upload CSV File"
      >
        <input
          type="file"
          accept=".csv"
          className="hidden"
          ref={fileInputRef}
          tabIndex={-1}
          onChange={onChange}
        />
        
        {status === "loading" ? (
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <span className="text-lg font-medium text-blue-600">Processing your file...</span>
          </div>
        ) : status === "success" ? (
          <div className="flex flex-col items-center">
            <svg className="w-16 h-16 text-green-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-lg font-medium text-green-600 mb-2">Upload Successful!</span>
            <span className="text-sm text-green-700 text-center">{feedback}</span>
          </div>
        ) : status === "error" ? (
          <div className="flex flex-col items-center">
            <svg className="w-16 h-16 text-red-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span className="text-lg font-medium text-red-600 mb-2">Upload Failed</span>
            <span className="text-sm text-red-700 text-center">{feedback}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <svg
              className="w-16 h-16 text-blue-400 mb-6 transition-transform duration-300 hover:scale-110"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <span className="text-xl font-semibold text-gray-700 mb-2">Upload CSV File</span>
            <span className="text-base text-gray-600 mb-1">Drag and drop your CSV file here</span>
            <span className="text-sm text-gray-500">or click to browse files</span>
            {fileName && (
              <div className="mt-4 px-4 py-2 bg-blue-100 rounded-lg">
                <span className="text-sm text-blue-700 font-medium">Selected: {fileName}</span>
              </div>
            )}
          </div>
        )}
      </div>
      
      {status === "idle" && (
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500 mb-2">Supported format: CSV files only</p>
          <p className="text-xs text-gray-400">Maximum file size: 10MB</p>
        </div>
      )}
    </div>
  );
}

