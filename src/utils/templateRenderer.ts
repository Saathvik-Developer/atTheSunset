function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export function renderTemplate(
    templateContent: string,
    data: Record<string, any>
): string {
    let html = templateContent;

    for (const [key, value] of Object.entries(data)) {
        html = html.replace(
            new RegExp(`{{${key}}}`, 'g'),
            escapeHtml(String(value ?? ''))
        );
    }

    return html;
}
