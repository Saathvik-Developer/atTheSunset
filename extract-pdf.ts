import fs from 'fs';
import pdf from 'pdf-parse';

async function extractText() {
    const dataBuffer = fs.readFileSync('public/templates/FORM_222.pdf');
    const data = await pdf(dataBuffer);
    fs.writeFileSync('form222.txt', data.text);
    console.log('Text extracted to form222.txt');
}

extractText().catch(console.error);
