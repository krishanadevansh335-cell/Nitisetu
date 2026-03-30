
import { GoogleGenerativeAI } from '@google/generative-ai';

async function verifySetup() {
    console.log('🔍 Verifying Environment Setup...\n');

    try {
        const geminiKey = process.env.GEMINI_API_KEY;

        console.log('✅ Configuration loaded.');

        // Check Gemini
        console.log('\n🤖 Checking Gemini API...');
        if (!geminiKey) {
            console.error('❌ GEMINI_API_KEY is missing in .env file.');
        } else {
            console.log('Key present: Yes');
            try {
                const genAI = new GoogleGenerativeAI(geminiKey);

                // Try gemini-2.5-flash first (User requested)
                console.log('Trying gemini-2.5-flash...');
                const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
                await model.generateContent('test');
                console.log('✅ Gemini API Connection: SUCCESS (gemini-2.5-flash)');

            } catch (error) {
                console.error('❌ Gemini API Connection: FAILED (gemini-2.5-flash)');
                console.error('Error:', error.message);

                // Fallback check to 1.5-flash
                try {
                    console.log('Trying gemini-1.5-flash...');
                    const genAIPro = new GoogleGenerativeAI(geminiKey);
                    const modelPro = genAIPro.getGenerativeModel({ model: 'gemini-1.5-flash' });
                    await modelPro.generateContent('test');
                    console.log('✅ Gemini API Connection: SUCCESS (gemini-1.5-flash)');
                } catch (e) {
                    console.error('❌ Gemini API Connection: FAILED (gemini-1.5-flash)');
                }
            }
        }

    } catch (error) {
        console.error('❌ Failed to load configuration:', error);
    }
}

verifySetup();
