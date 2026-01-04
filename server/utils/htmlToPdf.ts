import puppeteer from 'puppeteer';

export async function htmlToPdf(html: string): Promise<Buffer> {
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();

    await page.setContent(html, {
        waitUntil: 'networkidle0',
    });

    const pdfUint8Array = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
            top: '25mm',
            bottom: '25mm',
            left: '25mm',
            right: '25mm',
        },
    });

    await browser.close();

    // 🔥 THIS LINE FIXES EVERYTHING
    return Buffer.from(pdfUint8Array);
}
