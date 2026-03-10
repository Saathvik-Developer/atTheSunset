export function renderTemplate(
    templateContent: string,
    data: Record<string, any>
): string {
    let html = templateContent;

    for (const [key, value] of Object.entries(data)) {
        html = html.replace(
            new RegExp(`{{${key}}}`, 'g'),
            String(value ?? '')
        );
    }

    return html;
}
