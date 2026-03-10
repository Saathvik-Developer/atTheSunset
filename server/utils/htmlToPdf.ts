import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

export async function htmlToPdf(html: string): Promise<Buffer> {
    const isVercel = process.env.VERCEL === '1';

    const browser = await puppeteer.launch({
        args: isVercel ? chromium.args : ['--no-sandbox', '--disable-setuid-sandbox'],
        defaultViewport: chromium.defaultViewport,
        executablePath: isVercel ? await chromium.executablePath() : 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        headless: isVercel ? (chromium.headless as any) : true,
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
