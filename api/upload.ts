import { put } from '@vercel/blob';

export async function POST(request: Request) {
  try {
    // Check if body is present
    if (!request.body) {
      return Response.json({ error: 'Empty request body' }, { status: 400 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const caseId = formData.get('caseId') as string;
    const docId = formData.get('docId') as string;

    if (!file || !caseId || !docId) {
      return Response.json(
        { error: `Missing fields: ${!file ? 'file ' : ''}${!caseId ? 'caseId ' : ''}${!docId ? 'docId' : ''}` },
        { status: 400 }
      );
    }

    // Server-side validation
    const MAX_SIZE = 4.5 * 1024 * 1024; // Vercel Serverless Function Limit (4.5MB for Hobby)
    const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

    if (file.size > MAX_SIZE) {
      return Response.json({
        error: `File too large (${(file.size / (1024 * 1024)).toFixed(2)}MB). Vercel Serverless Functions have a 4.5MB limit on the Hobby plan.`
      }, { status: 413 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return Response.json({ error: `Invalid file type: ${file.type}. Only PDF and images are allowed.` }, { status: 415 });
    }

    // Sanitize caseId and docId to prevent path traversal
    const sanitize = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, '');
    const cleanCaseId = sanitize(caseId);
    const cleanDocId = sanitize(docId);

    // Environment check
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.error('MISSING BLOB_READ_WRITE_TOKEN');
      return Response.json({ error: 'Server configuration error: Missing Blob Token' }, { status: 500 });
    }

    // Use sanitized IDs and original extension
    const extension = file.name.substring(file.name.lastIndexOf('.'));
    const pathname = `${cleanCaseId}/${cleanDocId}${extension}`;

    // Pass file directly to put (works in Node.js 18+ and Edge)
    const blob = await put(pathname, file, {
      access: 'public', // TODO: Use signed URLs with Vercel Blob Pro for private access
    });

    return Response.json({
      id: docId,
      name: file.name,
      type: file.type,
      status: 'UPLOADED',
      uploadedAt: new Date().toISOString(),
      url: blob.url,
      storageName: blob.pathname
    });

  } catch (error: any) {
    console.error('UPLOAD ERROR:', error);
    return Response.json(
      { error: `Upload failed: ${error.message || 'Unknown error'}` },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}