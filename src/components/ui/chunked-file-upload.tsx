import React, { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Button } from './button';
import { Input } from './input';
import { Label } from './label';
import { Progress } from './progress';
import { X } from 'lucide-react';
import { useToast } from './use-toast';
import api from '@/services/api.config';

interface ChunkedFileUploadProps {
  endpoint: string;
  onFileUploaded: (fileData: { filename: string; url?: string }) => void;
  accept?: string;
  maxSizeMB?: number;
  label?: string;
  helpText?: string;
  buttonText?: string;
  showPreview?: boolean;
  onUploadStatusChange?: (isUploading: boolean) => void;
}

export function ChunkedFileUpload({
  endpoint,
  onFileUploaded,
  accept = "image/*",
  maxSizeMB = 10, // Default max size: 10MB
  label = "Upload File",
  helpText,
  buttonText = "Choose File",
  showPreview = true,
  onUploadStatusChange,
}: ChunkedFileUploadProps) {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Notify parent component about upload status changes
  useEffect(() => {
    if (onUploadStatusChange) {
      onUploadStatusChange(isUploading);
    }
  }, [isUploading, onUploadStatusChange]);

  const clearFile = () => {
    if (filePreview) {
      URL.revokeObjectURL(filePreview);
    }
    setFile(null);
    setFilePreview(null);
    setUploadProgress(0);
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Check file type
    if (accept !== "*" && !selectedFile.type.match(accept.replace(/\*/g, '.*'))) {
      setError(`Please select a valid file type (${accept})`);
      return;
    }

    // Check file size
    if (selectedFile.size > maxSizeMB * 1024 * 1024) {
      setError(`File size exceeds the ${maxSizeMB}MB limit`);
      return;
    }

    setError(null);
    setFile(selectedFile);

    // Create preview for image files
    if (showPreview && selectedFile.type.startsWith('image/')) {
      const objectUrl = URL.createObjectURL(selectedFile);
      setFilePreview(objectUrl);
    } else {
      setFilePreview(null);
    }
  };

  const uploadChunk = useCallback(async (
    chunkFile: File,
    chunkNumber: number,
    totalChunks: number,
    fileId: string,
    retryCount: number = 0
  ) => {
    const chunkSize = 1024 * 1024; // 1MB chunks
    const start = chunkNumber * chunkSize;
    const end = Math.min(chunkFile.size, start + chunkSize);
    const chunk = chunkFile.slice(start, end);
    
    const formData = new FormData();
    formData.append('image', chunk);
    formData.append('chunk', chunkNumber.toString());
    formData.append('chunks', totalChunks.toString());
    formData.append('name', chunkFile.name);
    formData.append('file_id', fileId);
    
    try {
      // Ensure we use the correct endpoint with the API base URL
      const apiEndpoint = endpoint.startsWith('/api/') 
        ? endpoint.replace('/api/', '') 
        : endpoint;
      
      const response = await api.post(apiEndpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const result = response.data;
      
      // Update progress
      setUploadProgress(Math.round((chunkNumber + 1) / totalChunks * 100));
      
      // If this was the last chunk or there was an error, return the result
      if (result.data?.is_last || result.status === 'error') {
        return result;
      }
      
      // Otherwise, upload the next chunk
      return uploadChunk(chunkFile, chunkNumber + 1, totalChunks, fileId);
    } catch (error: any) {
      console.error(`Error uploading chunk ${chunkNumber}:`, error);
      
      // Retry logic for network errors (max 3 retries per chunk)
      if (retryCount < 3) {
        console.log(`Retrying chunk ${chunkNumber}, attempt ${retryCount + 1}...`);
        // Wait for 1 second before retrying
        await new Promise(resolve => setTimeout(resolve, 1000));
        return uploadChunk(chunkFile, chunkNumber, totalChunks, fileId, retryCount + 1);
      }
      
      throw new Error(error.response?.data?.message || `Failed to upload chunk ${chunkNumber} after ${retryCount} retries`);
    }
  }, [endpoint]);

  const startUpload = async () => {
    if (!file) return;
    
    try {
      setIsUploading(true);
      setError(null);
      setUploadProgress(0);
      
      const chunkSize = 1024 * 1024; // 1MB chunks
      const totalChunks = Math.ceil(file.size / chunkSize);
      const fileId = uuidv4(); // Generate unique ID for this upload
      
      console.log(`Starting chunked upload of "${file.name}" (${(file.size / (1024 * 1024)).toFixed(2)} MB) in ${totalChunks} chunks...`);
      toast({
        title: "Upload Started",
        description: `Uploading file in ${totalChunks} chunks. Please don't close this window.`,
      });
      
      const result = await uploadChunk(file, 0, totalChunks, fileId);
      
      if (result.status === 'success') {
        toast({
          title: "Upload Successful",
          description: "File has been uploaded successfully."
        });
        onFileUploaded({
          filename: result.data.filename,
          url: result.data.url
        });
        setUploadProgress(100);
      } else {
        setError(result.message || 'Upload failed');
        toast({
          title: "Upload Failed",
          description: result.message || "An error occurred during upload.",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      console.error('Upload failed:', error);
      setError(error.message || 'Upload failed');
      toast({
        title: "Upload Failed",
        description: error.message || "An error occurred during upload.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Label htmlFor="file-upload">{label}</Label>
      
      <div className="flex items-center gap-3">
        <Input
          id="file-upload"
          type="file"
          onChange={handleFileChange}
          accept={accept}
          disabled={isUploading}
          className="max-w-xs"
        />
        {file && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearFile}
            disabled={isUploading}
          >
            <X className="h-4 w-4 mr-1" /> Clear
          </Button>
        )}
      </div>
      
      {helpText && <p className="text-xs text-muted-foreground">{helpText}</p>}
      
      {error && <p className="text-xs text-destructive">{error}</p>}
      
      {file && (
        <div className="space-y-3">
          <div className="text-sm">
            {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
          </div>
          
          {filePreview && (
            <div className="relative w-full max-w-xs h-32 overflow-hidden rounded-md border">
              <img
                src={filePreview}
                alt="File preview"
                className="object-cover w-full h-full"
              />
            </div>
          )}
          
          {isUploading && (
            <div className="space-y-1">
              <Progress value={uploadProgress} className="h-2" />
              <div className="text-xs text-right text-muted-foreground">
                {uploadProgress}%
              </div>
            </div>
          )}
          
          <Button
            type="button"
            onClick={startUpload}
            disabled={!file || isUploading}
            className="w-full max-w-xs"
          >
            {isUploading ? "Uploading..." : "Upload File"}
          </Button>
        </div>
      )}
    </div>
  );
} 