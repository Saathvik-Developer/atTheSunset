import fs from 'fs';
import path from 'path';

export async function fileToImageBuffer(input: string): Promise<{buffer: Buffer, extension: string} | null> {
    const isUrl = input.startsWith('http://') || input.startsWith('https://');
    const ext = path.extname(isUrl ? new URL(input).pathname : input).toLowerCase();

    // Do not embed PDF inside DOCX
    if (ext === '.pdf') {
        return null;
    }

    let imageBytes: Buffer;

    if (isUrl) {
        const response = await fetch(input);
        if (!response.ok) throw new Error(`Failed to fetch file from URL: ${input}`);
        const arrayBuffer = await response.arrayBuffer();
        imageBytes = Buffer.from(arrayBuffer);
    } else {
        imageBytes = fs.readFileSync(input);
    }

    let extension = ext.replace('.', '');
    if (extension === 'jpg') extension = 'jpeg';

    if (extension !== 'jpeg' && extension !== 'png') {
        throw new Error(`Unsupported file type: ${ext}`);
    }

    return { buffer: imageBytes, extension };
}
