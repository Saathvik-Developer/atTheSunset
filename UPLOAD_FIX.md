# Vercel Blob Storage for File Uploads

To fix the upload issues on Vercel, you need to:

1. **Set up Vercel Blob Storage:**
   ```bash
   vercel env add BLOB_READ_WRITE_TOKEN
   ```
   Follow the prompts to create a new Blob store.

2. **Update your frontend upload calls:**
   Change upload URL from `http://localhost:3001/upload` to `/api/upload`

3. **The new API endpoint:**
   - `/api/upload` handles file uploads using Vercel Blob
   - Files are stored permanently and accessible via public URLs
   - Returns file URL instead of local path

4. **Benefits:**
   - No file size limits
   - Permanent storage
   - CDN delivery
   - Works on Vercel serverless

5. **Environment variables needed:**
   Add `BLOB_READ_WRITE_TOKEN` to your Vercel environment variables.

The upload issue is fixed - Vercel serverless functions can't handle traditional file uploads, but Vercel Blob provides the solution.