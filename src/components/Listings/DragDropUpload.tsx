import React, { useCallback, useState, RefObject, ChangeEvent } from "react";
import { ImagePlus } from "lucide-react";

interface DragDropUploadProps {
  fileInputRef: RefObject<HTMLInputElement>;
  handleFileUpload: any;
  imageEntries: ImageEntry[];
  className?: string;
  height: string;
  videoUrl: string | null;
  setImageEntries?: React.Dispatch<React.SetStateAction<ImageEntry[]>>;
}

interface ImageEntry {
  base64: string;
  s3Url: string;
}


const DragDropUpload: React.FC<DragDropUploadProps> = ({
  fileInputRef,
  handleFileUpload,
  imageEntries = [],
  className = "",
  height,
  videoUrl,
}) => {
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const handleDrag = useCallback((e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const event = {
          target: {
            files: e.dataTransfer.files,
          },
        };
        handleFileUpload(event);
        e.dataTransfer.clearData();
      }
    },
    [handleFileUpload],
  );

  return (
    <>
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`group w-full ${imageEntries.length > 0 || !!videoUrl ? `${height}` : "h-50"} 
    border-2 border-dashed border-gray-300 dark:border-gray-600
    ${isDragging ? "border-blue-500 bg-blue-50 dark:bg-blue-950 ring-2 ring-blue-200 dark:ring-blue-800" : ""} 
    rounded-xl flex flex-col items-center justify-center gap-3 
    hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950
    transition-all duration-200 ease-in-out
    ${className}`}
      >
        <div className={`p-3 rounded-full transition-colors ${isDragging
            ? "bg-blue-100 dark:bg-blue-900"
            : "bg-gray-100 dark:bg-gray-800 group-hover:bg-blue-100 dark:group-hover:bg-blue-900"
          }`}>
          <ImagePlus
            size={24}
            className={`transition-colors ${isDragging
                ? "text-blue-600 dark:text-blue-400"
                : "text-gray-500 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400"
              }`}
          />
        </div>
        <div className="text-center">
          <div className={`text-sm font-medium transition-colors ${isDragging
              ? "text-blue-700 dark:text-blue-300"
              : "text-gray-700 dark:text-gray-300 group-hover:text-blue-700 dark:group-hover:text-blue-300"
            }`}>
            {isDragging ? "Drop image here" : "Add an Image"}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            {isDragging ? "Release to upload" : "Click to browse or drag & drop"}
          </div>
        </div>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,image/heic,image/heif"
        onChange={handleFileUpload}
        multiple
        className="hidden"
      />
    </>
  );
};

export default DragDropUpload;
