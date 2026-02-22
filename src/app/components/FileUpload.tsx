import { Upload, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';

interface FileUploadProps {
  onFilesSelect: (files: File[]) => void;
  multiple?: boolean;
  maxFiles?: number;
  selectedFiles?: File[];
  onRemoveFile?: (index: number) => void;
}

export function FileUpload({ 
  onFilesSelect, 
  multiple = false, 
  maxFiles = 1,
  selectedFiles = [],
  onRemoveFile
}: FileUploadProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onFilesSelect(files);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFilesSelect(files);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  return (
    <div className="space-y-4">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors cursor-pointer"
      >
        <input
          type="file"
          accept=".csv"
          multiple={multiple}
          onChange={handleFileChange}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
          <Upload className="size-12 text-gray-400" />
          <div>
            <p className="text-gray-600">
              {multiple 
                ? `Drop CSV files here or click to upload (max ${maxFiles} files)`
                : 'Drop CSV file here or click to upload'}
            </p>
            <p className="text-sm text-gray-400 mt-1">CSV files only</p>
          </div>
        </label>
      </div>

      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-gray-600">Selected files:</p>
          {selectedFiles.map((file, index) => (
            <Card key={index} className="p-3 flex items-center justify-between">
              <span className="text-sm">{file.name}</span>
              {onRemoveFile && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemoveFile(index)}
                  className="h-6 w-6 p-0"
                >
                  <X className="size-4" />
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
