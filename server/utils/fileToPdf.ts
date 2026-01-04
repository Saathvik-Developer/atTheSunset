import fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import path from 'path';

export async function fileToPdfBuffer(filePath: string): Promise<Buffer> {
    const ext = path.extname(filePath).toLowerCase();

    if (ext === '.pdf') {
        return fs.readFileSync(filePath);
    }

    // Image → PDF
    const imageBytes = fs.readFileSync(filePath);
    const pdf = await PDFDocument.create();

    let image;
    if (ext === '.jpg' || ext === '.jpeg') {
        image = await pdf.embedJpg(imageBytes);
    } else if (ext === '.png') {
        image = await pdf.embedPng(imageBytes);
    } else {
        throw new Error('Unsupported file type');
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
