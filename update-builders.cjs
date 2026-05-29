const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'server/docx-templates');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.docx.ts'));

for (const file of files) {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');

    // Replace signature
    content = content.replace(/export function build[A-Za-z]+\(data: Record<string, string>\): Document \{/g, (match) => {
        return match.replace('): Document {', ', annexures: any[] = []): Document {');
    });

    // Replace return createDocxDocument([
    content = content.replace(/return createDocxDocument\(\[/g, 'return createDocxDocument([\n');
    content = content.replace(/\]\);/g, '], annexures);');

    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Updated ' + file);
}
