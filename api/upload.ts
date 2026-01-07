import { put } from '@vercel/blob';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const caseId = formData.get('caseId') as string;
    const docId = formData.get('docId') as string;

    if (!file || !caseId || !docId) {
      return Response.json(
        { error: 'Missing file, caseId, or docId' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const blob = await put(`${caseId}/${docId}${file.name.substring(file.name.lastIndexOf('.'))}`, buffer, {
      access: 'public',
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

  } catch (error) {
    console.error('UPLOAD ERROR:', error);
    return Response.json(
      { error: 'Upload failed' },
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