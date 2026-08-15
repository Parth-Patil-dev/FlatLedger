import React, { useState, useRef } from 'react';
import { Camera, Upload, Trash2, Eye, FileText, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { compressImageFile, formatFileSize } from '../utils/imageCompressor';
import { CameraCaptureModal } from './CameraCaptureModal';
import { ImageViewerModal } from './ImageViewerModal';

interface AttachmentUploaderProps {
  receiptUrl?: string;
  onChange: (url: string | undefined) => void;
  disabled?: boolean;
}

export const AttachmentUploader: React.FC<AttachmentUploaderProps> = ({
  receiptUrl,
  onChange,
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isViewerOpen, setIsViewerOpen] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (JPEG, PNG, WebP, etc.).');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const compressed = await compressImageFile(file);
      onChange(compressed.dataUrl);
    } catch (err: any) {
      console.error('Image compression error:', err);
      setErrorMessage(err?.message || 'Failed to process image');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
    // Reset input so same file can be chosen again if needed
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleCameraCapture = (dataUrl: string) => {
    onChange(dataUrl);
  };

  const handleRemove = () => {
    onChange(undefined);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
          <span>Bill / Receipt Attachment (Optional)</span>
        </label>
        {receiptUrl && (
          <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Proof Attached
          </span>
        )}
      </div>

      {errorMessage && (
        <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        disabled={disabled || isProcessing}
        onChange={handleFileInputChange}
        className="hidden"
      />

      {receiptUrl ? (
        /* Preview Attached Image */
        <div className="p-3 rounded-xl bg-[#0A0B10] border border-white/[0.08] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              onClick={() => setIsViewerOpen(true)}
              className="relative w-14 h-14 rounded-lg bg-[#141522] border border-white/[0.1] overflow-hidden shrink-0 cursor-pointer group"
            >
              <img
                src={receiptUrl}
                alt="Receipt Proof"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Eye className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="min-w-0">
              <span className="text-xs font-bold text-white block truncate">
                Bill / Screenshot
              </span>
              <span className="text-[11px] text-[#8A8B98]">
                Image proof attached
              </span>
              <button
                type="button"
                onClick={() => setIsViewerOpen(true)}
                className="text-[11px] text-purple-400 hover:text-purple-300 font-semibold block mt-0.5 hover:underline text-left cursor-pointer"
              >
                View Fullscreen
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors"
              title="Replace with another file"
            >
              <Upload className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => setIsCameraOpen(true)}
              className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors"
              title="Retake with camera"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={handleRemove}
              className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors cursor-pointer"
              title="Remove attachment"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        /* Empty Choice State: Open Camera or Upload Image */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`p-4 rounded-xl border border-dashed transition-all ${
            isDragging
              ? 'border-purple-500 bg-purple-500/10'
              : 'border-white/[0.1] bg-[#0A0B10]/80 hover:border-white/[0.18]'
          }`}
        >
          {isProcessing ? (
            <div className="py-4 flex items-center justify-center gap-2 text-xs text-purple-300">
              <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
              <span>Optimizing image proof...</span>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-center sm:text-left">
                <span className="text-xs font-medium text-white block">
                  Add Bill Receipt or Screenshot
                </span>
                <span className="text-[11px] text-[#6B6C7B]">
                  Take a photo directly or upload screenshot (JPEG, PNG, WebP)
                </span>
              </div>

              {/* 2 Explicit Choices */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => setIsCameraOpen(true)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 text-xs font-bold transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Open Camera</span>
                </button>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#161724] hover:bg-[#1E1F30] text-[#D4D4D8] hover:text-white border border-white/[0.08] text-xs font-semibold transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Camera Capture Modal */}
      <CameraCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
      />

      {/* Full Image Viewer */}
      <ImageViewerModal
        imageUrl={isViewerOpen ? receiptUrl || null : null}
        onClose={() => setIsViewerOpen(false)}
      />
    </div>
  );
};
