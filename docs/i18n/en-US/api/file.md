# File upload API

<!-- zh-source: docs/api/file.md -->

Caomei Auth provides file upload capabilities, mainly for user avatar uploads. It supports multiple storage backends, including local storage, AWS S3, Vercel Blob and more.

## Basic information

-   **API base URL**: `https://auth.example.com/api`
-   **Authentication method**: Session Cookie (sign-in required)
-   **Supported formats**: JPEG, PNG, GIF, WebP
-   **Maximum file size**: 5MB
-   **Data format**: multipart/form-data

## Endpoint overview

| Endpoint           | Method | Description     | Permission requirement   |
| -------------- | ---- | -------- | ---------- |
| `/file/upload` | POST | Upload a file | Authenticated users |

## File upload

### POST /api/file/upload

Upload a file to the server, mainly for user avatar uploads.

#### Request format

Submit the file in `multipart/form-data` format:

```http
POST /api/file/upload
Content-Type: multipart/form-data
Cookie: better-auth.session_token=<session-token>

------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="file"; filename="avatar.jpg"
Content-Type: image/jpeg

[binary file data]
------WebKitFormBoundary7MA4YWxkTrZu0gW--
```

#### Request parameters

| Parameter   | Type | Required | Description         |
| ------ | ---- | ---- | ------------ |
| `file` | File | Yes   | The file to upload |

#### File restrictions

-   **Supported formats**:
    -   `image/jpeg` (.jpg, .jpeg)
    -   `image/png` (.png)
    -   `image/gif` (.gif)
    -   `image/webp` (.webp)
-   **Maximum file size**: 5MB (5,242,880 bytes)
-   **File name**: supports Chinese characters and special characters

#### Response example

**Success response (200 OK)**

```json
{
    "status": 200,
    "success": true,
    "url": "https://your-domain.com/uploads/avatar.jpg"
}
```

**Field description:**

| Field      | Type    | Description           |
| --------- | ------- | -------------- |
| `status`  | number  | HTTP status code    |
| `success` | boolean | Whether the upload succeeded   |
| `url`     | string  | Accessible URL of the file |

## Error handling

### Error response format

```json
{
    "status": 401,
    "success": false,
    "message": "Please sign in first"
}
```

### Common error codes

| Error code            | HTTP status code | Description             |
| ------------------- | ----------- | ---------------- |
| `UNAUTHORIZED`      | 401         | Not authenticated or invalid token |
| `NO_FILE_PROVIDED`  | 400         | No file provided       |
| `FILE_TOO_LARGE`    | 400         | File size exceeds the limit |
| `INVALID_FILE_TYPE` | 400         | Unsupported file type |
| `UPLOAD_FAILED`     | 500         | Upload failed         |
| `STORAGE_ERROR`     | 500         | Storage service error     |

### Error handling example

```javascript
try {
    const response = await fetch("/api/file/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
    }

    const result = await response.json();
    console.log("Upload succeeded:", result.url);
} catch (error) {
    console.error("Upload failed:", error.message);
}
```

## Storage configuration

Caomei Auth supports multiple storage backends, configured through environment variables:

### AWS S3

```env
STORAGE_TYPE=s3
STORAGE_S3_BUCKET=your-bucket-name
STORAGE_S3_REGION=us-east-1
STORAGE_S3_ACCESS_KEY_ID=your-access-key
STORAGE_S3_SECRET_ACCESS_KEY=your-secret-key
STORAGE_S3_URL_PREFIX=https://your-bucket.s3.amazonaws.com
```

### Vercel Blob

```env
STORAGE_TYPE=vercel-blob
BLOB_READ_WRITE_TOKEN=your-vercel-blob-token
```

## Usage examples

### JavaScript/TypeScript

#### Basic upload

```javascript
async function uploadFile(file) {
    const formData = new FormData();
    formData.append("file", file);

    try {
        const response = await fetch("/api/file/upload", {
            method: "POST",
            credentials: "include",
            body: formData,
        });

        if (!response.ok) {
            throw new Error("Upload failed");
        }

        const result = await response.json();
        return result.url;
    } catch (error) {
        console.error("Upload error:", error);
        throw error;
    }
}

// Usage example
const fileInput = document.getElementById("avatar-input");
const file = fileInput.files[0];
const avatarUrl = await uploadFile(file);
```

#### Upload with progress bar

```javascript
async function uploadFileWithProgress(file, onProgress) {
    const formData = new FormData();
    formData.append("file", file);

    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener("progress", (event) => {
            if (event.lengthComputable) {
                const percentComplete = (event.loaded / event.total) * 100;
                onProgress(Math.round(percentComplete));
            }
        });

        xhr.addEventListener("load", () => {
            if (xhr.status === 200) {
                const result = JSON.parse(xhr.responseText);
                resolve(result.url);
            } else {
                reject(new Error("Upload failed"));
            }
        });

        xhr.addEventListener("error", () => {
            reject(new Error("Network error"));
        });

        xhr.open("POST", "/api/file/upload");
        xhr.withCredentials = true;
        xhr.send(formData);
    });
}

// Usage example
const file = fileInput.files[0];
const avatarUrl = await uploadFileWithProgress(
    file,
    (progress) => {
        console.log(`Upload progress: ${progress}%`);
    }
);
```

#### File preview and validation

```javascript
function validateFile(file) {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.type)) {
        throw new Error("Unsupported file type");
    }

    if (file.size > maxSize) {
        throw new Error("File size exceeds the 5MB limit");
    }

    return true;
}

function previewImage(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.readAsDataURL(file);
    });
}

// Complete upload flow
async function handleFileUpload(file) {
    try {
        // Validate the file
        validateFile(file);

        // Preview the image
        const preview = await previewImage(file);
        showPreview(preview);

        // Upload the file
        const avatarUrl = await uploadFileWithProgress(
            file,
            (progress) => {
                updateProgressBar(progress);
            }
        );

        // Update the user avatar
        await updateUserAvatar(avatarUrl);

        console.log("Avatar updated successfully!");
    } catch (error) {
        console.error("Upload failed:", error.message);
        showError(error.message);
    }
}
```

### Vue 3 Composition API

```vue
<template>
    <div class="upload-container">
        <input
            ref="fileInput"
            type="file"
            accept="image/*"
            @change="handleFileChange"
            hidden
        />

        <div class="avatar-preview" @click="selectFile">
            <img v-if="previewUrl" :src="previewUrl" alt="Avatar preview" />
            <div v-else class="placeholder">Click to upload an avatar</div>
        </div>

        <div v-if="uploading" class="progress-bar">
            <div class="progress" :style="{ width: progress + '%' }"></div>
        </div>
    </div>
</template>

<script setup>
import { ref } from "vue";

const fileInput = ref();
const previewUrl = ref("");
const uploading = ref(false);
const progress = ref(0);

function selectFile() {
    fileInput.value.click();
}

async function handleFileChange(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
        validateFile(file);
        previewUrl.value = await previewImage(file);
        await uploadFile(file);
    } catch (error) {
        alert(error.message);
    }
}

function validateFile(file) {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
        throw new Error("Unsupported file type");
    }

    if (file.size > maxSize) {
        throw new Error("File size exceeds the 5MB limit");
    }
}

function previewImage(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.readAsDataURL(file);
    });
}

async function uploadFile(file) {
    const formData = new FormData();
    formData.append("file", file);

    uploading.value = true;
    progress.value = 0;

    try {
        const response = await fetch("/api/file/upload", {
            method: "POST",
            credentials: "include",
            body: formData,
        });

        if (!response.ok) {
            throw new Error("Upload failed");
        }

        const result = await response.json();

        // Update the user avatar
        await updateUserAvatar(result.url);

        console.log("Avatar updated successfully!");
    } finally {
        uploading.value = false;
        progress.value = 0;
    }
}
</script>
```

### React Hook

```typescript
import { useState, useCallback } from "react";

interface UploadResult {
    url: string;
    filename: string;
    size: number;
    mimetype: string;
    uploadedAt: string;
}

export function useFileUpload() {
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);

    const uploadFile = useCallback(
        async (file: File): Promise<UploadResult> => {
            const formData = new FormData();
            formData.append("file", file);

            setUploading(true);
            setProgress(0);

            try {
                const response = await fetch("/api/file/upload", {
                    method: "POST",
                    credentials: "include",
                    body: formData,
                });

                if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.message);
                }

                const result = await response.json();
                return result;
            } finally {
                setUploading(false);
                setProgress(0);
            }
        },
        []
    );

    return {
        uploadFile,
        uploading,
        progress,
    };
}
```

## Security notes

1. **File type validation**: the server validates the real MIME type of the file, not just the file extension
2. **File size limit**: prevents excessively large files from consuming server resources
3. **Access control**: only authenticated users can upload files
4. **File scanning**: integrating virus scanning in production is recommended
5. **CDN configuration**: distributing static files through a CDN is recommended for faster access

## Performance optimization

1. **Image compression**: the front end can compress images before uploading
2. **Format conversion**: convert large images to WebP format to reduce file size
3. **Cache settings**: set appropriate cache headers for uploaded files
4. **Asynchronous processing**: large file uploads can consider chunked upload

With the file upload API, you can easily provide avatar upload for your users. For more help, see [Best practices](/docs/development/best-practices) (Chinese) or the [troubleshooting guide](../usage/troubleshooting.md).
