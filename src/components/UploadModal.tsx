import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { X, UploadCloud, FileText } from "lucide-react";
import { twMerge } from "tailwind-merge";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File) => void;
}

export function UploadModal({ isOpen, onClose, onUpload }: UploadModalProps) {
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setIsUploading(true);
      // Simulate network delay for the animation
      setTimeout(() => {
        setIsUploading(false);
        onUpload(acceptedFiles[0]);
        onClose();
      }, 2000);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    maxFiles: 1,
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-xl"
          >
            {/* Soft Radial Glow behind the modal */}
            <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-indigo-500/20 blur-[80px]" />

            <button
              onClick={onClose}
              className="absolute right-4 top-4 text-slate-400 hover:text-white"
            >
              <X size={20} />
            </button>

            <h2 className="mb-2 text-2xl font-bold text-white">
              Upload Statement
            </h2>
            <p className="mb-6 text-sm text-slate-400">
              Drag and drop your bank CSV file here. The AI will categorize
              everything automatically.
            </p>

            {/* Dropzone */}
            <div
              {...getRootProps()}
              className={twMerge(
                "relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 transition-colors",
                isDragActive
                  ? "border-indigo-500 bg-indigo-500/10"
                  : "border-slate-700 hover:border-slate-500 hover:bg-white/5",
                isUploading &&
                  "pointer-events-none border-emerald-500/50 bg-emerald-500/5",
              )}
            >
              <input {...getInputProps()} />

              {!isUploading ? (
                <>
                  <div className="mb-4 rounded-full bg-slate-800 p-4">
                    <UploadCloud size={32} className="text-indigo-400" />
                  </div>
                  <p className="font-medium text-slate-200">
                    Click to upload or drag & drop
                  </p>
                  <p className="mt-1 text-xs text-slate-400">CSV files only</p>
                </>
              ) : (
                <div className="flex flex-col items-center w-full">
                  <FileText
                    size={32}
                    className="mb-4 text-emerald-400 animate-pulse"
                  />
                  <p className="mb-4 font-medium text-emerald-400">
                    Categorizing with AI...
                  </p>

                  {/* Framer Motion Progress Bar */}
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <motion.div
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 1.8, ease: "easeInOut" }}
                      className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                    />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
