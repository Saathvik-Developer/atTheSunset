import { htmlToPdf } from '../server/utils/htmlToPdf';

export async function POST(request: Request) {
  try {
    const { html } = await request.json();
    if (!html || typeof html !== 'string') {
      return Response.json({ error: 'Missing or invalid html' }, { status: 400 });
    }

    const pdf = await htmlToPdf(html);

    return new Response(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="document.pdf"',
      },
    });
  } catch (err) {
    console.error('Render PDF error:', err);
    return Response.json({ error: 'PDF generation failed' }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
