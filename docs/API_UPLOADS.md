# File Upload API Documentation

## Overview

The File Upload API provides endpoints for uploading proof attachments (images, PDFs, Word documents) to Cloudinary. Files are validated for type and size, automatically organized in folders, and images are optimized for web delivery.

## Base URL

```
http://72.61.227.176:5000/api/uploads
```

## Authentication

All endpoints require JWT authentication. Include the access token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## File Specifications

### Allowed File Types

| Type | MIME Type | Extensions |
|------|-----------|------------|
| JPEG Image | `image/jpeg` | `.jpg`, `.jpeg` |
| PNG Image | `image/png` | `.png` |
| PDF Document | `application/pdf` | `.pdf` |
| Word Document | `application/msword` | `.doc` |
| Word Document (Modern) | `application/vnd.openxmlformats-officedocument.wordprocessingml.document` | `.docx` |

### File Size Limits

- **Maximum file size**: 10MB per file
- **Multiple upload**: Maximum 5 files per request

### Image Optimization

Images are automatically optimized:
- **Max width**: 1200px (maintains aspect ratio)
- **Quality**: 80%
- **Format**: Original format preserved

### Folder Structure

Files are organized by upload date:
```
fieldx/proofs/YYYY/MM/filename
```

Example: `fieldx/proofs/2025/11/expense-proof-abc123.jpg`

---

## Endpoints

### 1. Upload Single File

Upload a single file to Cloudinary.

**Endpoint:** `POST /api/uploads`

**Content-Type:** `multipart/form-data`

**Form Data:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `file` | File | Yes | File to upload |

**Request Example (cURL):**

```bash
curl -X POST http://72.61.227.176:5000/api/uploads \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "file=@/path/to/expense-proof.jpg"
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567890/fieldx/proofs/2025/11/expense-proof.jpg",
    "filename": "expense-proof.jpg",
    "fileType": "image/jpeg",
    "fileSize": 245678,
    "fileSizeFormatted": "239.92 KB",
    "width": 1200,
    "height": 900,
    "format": "jpg",
    "publicId": "fieldx/proofs/2025/11/expense-proof",
    "uploadedAt": "2025-11-16T15:30:00.000Z"
  }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `url` | string | Cloudinary secure URL |
| `filename` | string | Original filename |
| `fileType` | string | MIME type |
| `fileSize` | number | File size in bytes |
| `fileSizeFormatted` | string | Human-readable file size |
| `width` | number | Image width (images only) |
| `height` | number | Image height (images only) |
| `format` | string | File format |
| `publicId` | string | Cloudinary public ID |
| `uploadedAt` | string | Upload timestamp |

**Error Responses:**

```json
{
  "success": false,
  "message": "No file uploaded. Please provide a file in the \"file\" field"
}
```

```json
{
  "success": false,
  "message": "File too large. Maximum size is 10MB"
}
```

```json
{
  "success": false,
  "message": "Invalid file type. Allowed types: image/jpeg, image/png, application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
}
```

---

### 2. Upload Multiple Files

Upload multiple files at once (maximum 5 files).

**Endpoint:** `POST /api/uploads/multiple`

**Content-Type:** `multipart/form-data`

**Form Data:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `files` | File[] | Yes | Array of files to upload (max 5) |

**Request Example (cURL):**

```bash
curl -X POST http://72.61.227.176:5000/api/uploads/multiple \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "files=@/path/to/proof1.jpg" \
  -F "files=@/path/to/proof2.pdf" \
  -F "files=@/path/to/proof3.png"
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "3 file(s) uploaded successfully",
  "data": {
    "files": [
      {
        "url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567890/fieldx/proofs/2025/11/proof1.jpg",
        "filename": "proof1.jpg",
        "fileType": "image/jpeg",
        "fileSize": 245678,
        "fileSizeFormatted": "239.92 KB",
        "width": 1200,
        "height": 900,
        "format": "jpg",
        "publicId": "fieldx/proofs/2025/11/proof1",
        "uploadedAt": "2025-11-16T15:30:00.000Z"
      },
      {
        "url": "https://res.cloudinary.com/your-cloud/raw/upload/v1234567891/fieldx/proofs/2025/11/proof2.pdf",
        "filename": "proof2.pdf",
        "fileType": "application/pdf",
        "fileSize": 512000,
        "fileSizeFormatted": "500 KB",
        "format": "pdf",
        "publicId": "fieldx/proofs/2025/11/proof2",
        "uploadedAt": "2025-11-16T15:30:01.000Z"
      },
      {
        "url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567892/fieldx/proofs/2025/11/proof3.png",
        "filename": "proof3.png",
        "fileType": "image/png",
        "fileSize": 189456,
        "fileSizeFormatted": "185.02 KB",
        "width": 800,
        "height": 600,
        "format": "png",
        "publicId": "fieldx/proofs/2025/11/proof3",
        "uploadedAt": "2025-11-16T15:30:02.000Z"
      }
    ],
    "count": 3,
    "totalSize": 947134
  }
}
```

**Error Responses:**

```json
{
  "success": false,
  "message": "No files uploaded. Please provide files in the \"files\" field"
}
```

```json
{
  "success": false,
  "message": "Too many files. Maximum is 5 files"
}
```

---

### 3. Delete File

Delete a file from Cloudinary (admin only).

**Endpoint:** `DELETE /api/uploads/:publicId`

**URL Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `publicId` | string | Cloudinary public ID (replace `/` with `-`) |

**Example:**
- Public ID: `fieldx/proofs/2025/11/expense-proof`
- URL: `/api/uploads/fieldx-proofs-2025-11-expense-proof`

**Request Example (cURL):**

```bash
curl -X DELETE http://72.61.227.176:5000/api/uploads/fieldx-proofs-2025-11-expense-proof \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "File deleted successfully",
  "data": {
    "publicId": "fieldx/proofs/2025/11/expense-proof",
    "result": "ok"
  }
}
```

**Error Responses:**

```json
{
  "success": false,
  "message": "Only admins can delete files"
}
```

```json
{
  "success": false,
  "message": "File not found or already deleted"
}
```

---

## Usage Examples

### JavaScript (Axios)

```javascript
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const API_URL = 'http://72.61.227.176:5000/api';
const accessToken = 'your_access_token';

// Upload single file
const uploadFile = async (filePath) => {
  try {
    const formData = new FormData();
    formData.append('file', fs.createReadStream(filePath));

    const response = await axios.post(
      `${API_URL}/uploads`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    console.log('File uploaded:', response.data.data.url);
    return response.data.data;
  } catch (error) {
    console.error('Upload error:', error.response.data);
  }
};

// Upload multiple files
const uploadMultipleFiles = async (filePaths) => {
  try {
    const formData = new FormData();

    for (const filePath of filePaths) {
      formData.append('files', fs.createReadStream(filePath));
    }

    const response = await axios.post(
      `${API_URL}/uploads/multiple`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    console.log(`${response.data.data.count} files uploaded`);
    return response.data.data.files;
  } catch (error) {
    console.error('Upload error:', error.response.data);
  }
};

// Delete file
const deleteFile = async (publicId) => {
  try {
    // Replace / with - in public ID
    const encodedPublicId = publicId.replace(/\//g, '-');

    const response = await axios.delete(
      `${API_URL}/uploads/${encodedPublicId}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` }
      }
    );

    console.log('File deleted:', response.data);
  } catch (error) {
    console.error('Delete error:', error.response.data);
  }
};

// Example usage
uploadFile('./expense-proof.jpg');
uploadMultipleFiles(['./proof1.jpg', './proof2.pdf', './proof3.png']);
deleteFile('fieldx/proofs/2025/11/expense-proof');
```

### React (Frontend)

```javascript
import axios from 'axios';

const API_URL = 'http://72.61.227.176:5000/api';

// Upload file with progress tracking
const uploadFileWithProgress = async (file, onProgress) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('accessToken');

    const response = await axios.post(
      `${API_URL}/uploads`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      }
    );

    return response.data.data;
  } catch (error) {
    console.error('Upload error:', error.response?.data);
    throw error;
  }
};

// React component example
function FileUploadComponent() {
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedUrl, setUploadedUrl] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      const result = await uploadFileWithProgress(file, setUploadProgress);
      setUploadedUrl(result.url);
      alert('File uploaded successfully!');
    } catch (error) {
      alert('Upload failed: ' + error.message);
    }
  };

  return (
    <div>
      <input type="file" onChange={handleFileChange} />
      <button onClick={handleUpload}>Upload</button>
      {uploadProgress > 0 && <p>Progress: {uploadProgress}%</p>}
      {uploadedUrl && <img src={uploadedUrl} alt="Uploaded" />}
    </div>
  );
}
```

---

## Integration with Expense Model

### Storing Upload URLs

When creating or updating an expense, store the uploaded file URLs in the `attachments` array:

```javascript
const uploadResult = await uploadFile(file);

const expense = new Expense({
  userId: req.user.userId,
  type: 'journey',
  description: 'Client meeting',
  amount: 500,
  attachments: [
    {
      url: uploadResult.url,
      filename: uploadResult.filename,
      fileType: uploadResult.fileType,
      fileSize: uploadResult.fileSize,
      uploadedAt: uploadResult.uploadedAt
    }
  ]
});

await expense.save();
```

### Complete Workflow

1. **User uploads file** → `POST /api/uploads`
2. **Get Cloudinary URL** → Store in variable
3. **Create expense** → Include URL in `attachments` array
4. **If expense creation fails** → Delete file from Cloudinary
5. **If expense is deleted** → Optionally delete files from Cloudinary

### Error Handling

```javascript
let uploadedFile;

try {
  // Upload file
  uploadedFile = await uploadFile(file);

  // Create expense
  const expense = new Expense({
    // ... expense data
    attachments: [uploadedFile]
  });
  await expense.save();

} catch (error) {
  // If expense creation fails, delete uploaded file
  if (uploadedFile && uploadedFile.publicId) {
    await deleteFromCloudinary(uploadedFile.publicId);
  }
  throw error;
}
```

---

## Best Practices

1. **Validate before upload**: Check file type and size on client-side before uploading
2. **Show progress**: Use upload progress tracking for better UX
3. **Handle errors**: Provide clear error messages to users
4. **Clean up**: Delete files from Cloudinary if database operation fails
5. **Optimize images**: Let Cloudinary handle image optimization automatically
6. **Use secure URLs**: Always use HTTPS URLs from Cloudinary
7. **Store metadata**: Save file size, type, and upload date in database
8. **Limit file count**: Don't allow too many attachments per expense

---

## Error Handling

### Common Error Codes

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Invalid file type, size, or missing file |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Not an admin (delete only) |
| 500 | Internal Server Error - Upload or deletion failed |

### Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (development only)"
}
```

---

## Cloudinary Configuration

### Environment Variables

Add these to your `.env` file:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Getting Cloudinary Credentials

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Go to Dashboard
3. Copy Cloud Name, API Key, and API Secret
4. Add to `.env` file

---

## Security Considerations

1. **Authentication required**: All endpoints require valid JWT token
2. **File type validation**: Only allowed file types can be uploaded
3. **File size limits**: Prevents large file uploads
4. **Admin-only deletion**: Only admins can delete files
5. **Secure URLs**: Cloudinary provides HTTPS URLs
6. **Audit logging**: All uploads and deletions are logged

---

## Performance Optimization

1. **Memory storage**: Files are not saved to disk, reducing I/O
2. **Automatic image optimization**: Cloudinary resizes and compresses images
3. **CDN delivery**: Files served from Cloudinary's global CDN
4. **Lazy loading**: Load images only when needed
5. **Responsive images**: Use Cloudinary transformations for different screen sizes

---

## Troubleshooting

### Issue: Upload fails with "Invalid file type"

**Solution:** Check that file MIME type is in the allowed list. Some files may have incorrect MIME types.

### Issue: Upload fails with "File too large"

**Solution:** Compress the file or reduce image quality before uploading. Maximum size is 10MB.

### Issue: Cloudinary upload fails

**Possible causes:**
- Invalid Cloudinary credentials
- Network connectivity issues
- Cloudinary service down

**Solution:** Check environment variables and Cloudinary dashboard.

### Issue: Delete fails with "File not found"

**Possible causes:**
- File already deleted
- Incorrect public ID
- Wrong resource type

**Solution:** Verify public ID format and resource type (image vs raw).

---

## Related APIs

- [Expense API](./API_EXPENSES.md) - Expense CRUD operations with attachments
- [Authentication API](./API_AUTH.md) - User authentication
- [Approval API](./API_APPROVALS.md) - Expense approval workflow

---

**Last Updated:** 2025-11-16
**API Version:** 1.0.0

