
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
                const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
                const result = await model.generateContent('Hello, are you working?');
                const response = await result.response;
                console.log('✅ Gemini API Connection: SUCCESS');
                console.log('Response:', response.text().substring(0, 50) + '...');
            } catch (error: any) {
                console.error('❌ Gemini API Connection: FAILED');
                console.error('Error:', error.message);
            }
        }

    } catch (error) {
        console.error('❌ Failed to load configuration:', error);
    }
}

verifySetup();
