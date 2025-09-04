# Chunked File Upload Component

This component provides a user interface for uploading large files in smaller chunks, making it more reliable for large files and poor network connections.

## Features

- Split files into smaller chunks (default: 1MB)
- Upload progress tracking
- File validation (type and size)
- Preview for image files
- Automatic retries for failed chunks
- Supports custom endpoints

## Usage

```tsx
import { ChunkedFileUpload } from "@/components/ui/chunked-file-upload";

function YourComponent() {
  return (
    <ChunkedFileUpload
      endpoint="/api/admin/upload/banner-image"
      accept="image/*"
      maxSizeMB={50}
      label="Upload Image"
      helpText="Upload a large image (up to 50MB) in smaller chunks"
      onFileUploaded={(fileData) => {
        console.log("Uploaded file:", fileData.filename);
        console.log("File URL:", fileData.url);
        
        // Use the uploaded filename in your form
        setMyForm({
          ...myForm,
          image_filename: fileData.filename
        });
      }}
    />
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `endpoint` | `string` | - | The API endpoint that handles chunked uploads |
| `onFileUploaded` | `(fileData: { filename: string; url?: string }) => void` | - | Callback function called when upload is complete |
| `accept` | `string` | `"image/*"` | File types to accept (MIME types) |
| `maxSizeMB` | `number` | `10` | Maximum file size in megabytes |
| `label` | `string` | `"Upload File"` | Label for the file input |
| `helpText` | `string` | - | Optional help text to display under the file input |
| `buttonText` | `string` | `"Choose File"` | Text for the file selection button |
| `showPreview` | `boolean` | `true` | Whether to show a preview for image files |

## API Requirements

The server endpoint should handle the following FormData fields:

- `image`: The file chunk (binary data)
- `chunk`: The current chunk number (starting from 0)
- `chunks`: Total number of chunks
- `name`: Original file name
- `file_id`: Unique ID for the upload session

## Response Format

The server should respond with the following JSON format:

### For non-final chunks:

```json
{
  "status": "success",
  "data": {
    "file_id": "550e8400-e29b-41d4-a716-446655440000",
    "chunk": 0,
    "chunks": 5,
    "is_last": false,
    "progress": 20
  }
}
```

### For the final chunk:

```json
{
  "status": "success",
  "data": {
    "file_id": "550e8400-e29b-41d4-a716-446655440000",
    "filename": "1627308546_my-image.jpg",
    "is_last": true,
    "url": "https://cdn.wmefi.co.in/banners/1627308546_my-image.jpg"
  }
}
```

### For errors:

```json
{
  "status": "error",
  "message": "Error message goes here"
}
```

## Integration with Forms

After successful upload, use the returned `filename` in your form data instead of passing the file directly.

Example:

```tsx
// In your form submit handler
const handleSubmit = (e) => {
  e.preventDefault();
  
  const formData = {
    title: title,
    description: description,
    // Use the filename from chunked upload instead of file object
    image_filename: uploadedImageFilename,
    // ... other form fields
  };
  
  // Submit the form with the filename reference
  onSubmit(formData);
}
``` 