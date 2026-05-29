import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import fs from 'fs';
import path from 'path';

export function buildForm222Templater(data: Record<string, string>): Buffer {
    // Load the tagged template
    const templatePath = path.join(process.cwd(), 'templates', 'AFGIS_222_Form_Tagged.docx');
    
    if (!fs.existsSync(templatePath)) {
        throw new Error("Form 222 tagged template not found at " + templatePath);
    }
    
    const content = fs.readFileSync(templatePath, 'binary');

    // Initialize PizZip and Docxtemplater
    const zip = new PizZip(content);
    
    const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
        delimiters: { start: '{{', end: '}}' }
    });

    // Replace the tags with data
    doc.render(data);

    // Get the filled document as a Buffer
    const buffer = doc.getZip().generate({
        type: 'nodebuffer',
        compression: 'DEFLATE',
    });

    return buffer;
}
