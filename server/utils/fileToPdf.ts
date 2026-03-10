import fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import path from 'path';

export async function fileToPdfBuffer(input: string): Promise<Buffer> {
    const isUrl = input.startsWith('http://') || input.startsWith('https://');
    const ext = path.extname(isUrl ? new URL(input).pathname : input).toLowerCase();

    let imageBytes: Buffer;

    if (isUrl) {
        const response = await fetch(input);
        if (!response.ok) throw new Error(`Failed to fetch file from URL: ${input}`);
        const arrayBuffer = await response.arrayBuffer();
        imageBytes = Buffer.from(arrayBuffer);
    } else {
        imageBytes = fs.readFileSync(input);
    }

    if (ext === '.pdf') {
        return imageBytes;
    }

    // Image → PDF
    const pdf = await PDFDocument.create();

    let image;
    if (ext === '.jpg' || ext === '.jpeg') {
        image = await pdf.embedJpg(imageBytes);
    } else if (ext === '.png') {
        image = await pdf.embedPng(imageBytes);
    } else {
        throw new Error(`Unsupported file type: ${ext}`);
    }

    const page = pdf.addPage([image.width, image.height]);
    page.drawImage(image, {
        x: 0,
        y: 0,
        width: image.width,
        height: image.height,
    });

    const bytes = await pdf.save();
    return Buffer.from(bytes);
}
