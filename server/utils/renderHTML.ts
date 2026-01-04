import fs from 'fs';
import path from 'path';

export function renderTemplate(
    templateName: string,
    data: Record<string, unknown>
): string {
    const templatePath = path.join(
        process.cwd(),
        'templates',
        templateName
    );

    if (!fs.existsSync(templatePath)) {
        throw new Error(`Template not found: ${templatePath}`);
    }

    let html = fs.readFileSync(templatePath, 'utf-8');

    for (const [key, value] of Object.entries(data)) {
        html = html.replace(
            new RegExp(`{{${key}}}`, 'g'),
            String(value ?? '')
        );
    }

    return html;
}
