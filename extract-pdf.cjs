const fs = require('fs');
const pdf = require('pdf-parse');

async function extract() {
    const dataBuffer = fs.readFileSync('public/templates/FORM_222.pdf');
    const data = await pdf(dataBuffer);
    fs.writeFileSync('form222.txt', data.text);
    console.log('done');
}
extract();
