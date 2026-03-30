import puppeteer, { Browser, Page } from 'puppeteer';

export interface ComplaintDetails {
    name: string;
    email: string;
    mobile: string;
    incidentDate: string;
    incidentDescription: string;
    suspectDetails?: string;
}

export class AutomationService {
    private browser: Browser | null = null;

    async launchBrowser() {
        if (!this.browser) {
            this.browser = await puppeteer.launch({
                headless: false, // Headful for demo purposes so user can see it
                defaultViewport: null,
                args: ['--start-maximized']
            });
        }
        return this.browser;
    }

    async closeBrowser() {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }

    /**
     * Navigates to the National Cyber Crime Reporting Portal (Mock/Demo flow)
     * Note: Real portal requires OTP/CAPTCHA, so this will automate up to a certain point
     * or use a safe test form for demonstration.
     */
    async fileCyberComplaint(details: ComplaintDetails): Promise<{ success: boolean; message: string; screenshot?: string }> {
        try {
            await this.launchBrowser();
            if (!this.browser) throw new Error('Failed to launch browser');

            const page = await this.browser.newPage();

            // For demonstration, we will use a mock form or a generic form filler test site
            // In a real scenario, this would be 'https://cybercrime.gov.in/'
            // Using a form filler practice site for stability in this demo
            await page.goto('https://automationintesting.online/', { waitUntil: 'networkidle2' });

            // Simulate filling a contact/complaint form
            // Note: Selectors are specific to the target site

            // Wait for form to be visible
            await page.waitForSelector('input[data-testid="ContactName"]', { timeout: 5000 }).catch(() => null);

            // Fill Name
            const nameInput = await page.$('input[data-testid="ContactName"]');
            if (nameInput) {
                await nameInput.type(details.name);
            }

            // Fill Email
            const emailInput = await page.$('input[data-testid="ContactEmail"]');
            if (emailInput) {
                await emailInput.type(details.email);
            }

            // Fill Phone
            const phoneInput = await page.$('input[data-testid="ContactPhone"]');
            if (phoneInput) {
                await phoneInput.type(details.mobile);
            }

            // Fill Description
            const descInput = await page.$('textarea[data-testid="ContactDescription"]');
            if (descInput) {
                await descInput.type(`Incident Date: ${details.incidentDate}\n\n${details.incidentDescription}`);
            }

            // Take a screenshot to prove it worked
            const screenshot = await page.screenshot({ encoding: 'base64' });

            // Keep browser open for a moment so user can see (if running locally)
            // In production, we'd close it or keep it open for human intervention
            await new Promise(r => setTimeout(r, 5000));

            await this.closeBrowser();

            return {
                success: true,
                message: 'Form filled successfully (Demo Mode)',
                screenshot: `data:image/png;base64,${screenshot}`
            };

        } catch (error) {
            console.error('Automation Error:', error);
            await this.closeBrowser();
            return {
                success: false,
                message: error instanceof Error ? error.message : 'Unknown automation error'
            };
        }
    }
}

export const automationService = new AutomationService();
