import { PDFDocument } from 'pdf-lib';
import fs from 'fs';

async function listFields() {
    const pdfBytes = fs.readFileSync('public/templates/FORM_222.pdf');
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const form = pdfDoc.getForm();
    const fields = form.getFields();

    console.log(`Found ${fields.length} fields:`);
    for (const field of fields) {
        const name = field.getName();
        const type = field.constructor.name;
        console.log(`- ${name} (${type})`);
    }
}

listFields().catch(console.error);
