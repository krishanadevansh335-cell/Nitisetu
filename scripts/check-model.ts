import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';

async function checkModel() {
    try {
        // 1. Load API Key from .env manually
        const envPath = path.join(process.cwd(), '.env');
        let apiKey = process.env.GEMINI_API_KEY;

        if (fs.existsSync(envPath)) {
            const envContent = fs.readFileSync(envPath, 'utf-8');
            const match = envContent.match(/GEMINI_API_KEY=(.*)/);
            if (match) {
                apiKey = match[1].trim();
            }
        }

        if (!apiKey) {
            console.error('❌ GEMINI_API_KEY not found in .env or environment variables.');
            process.exit(1);
        }

        console.log('✅ Found API Key. Testing access to gemini-2.0-flash-exp...');

        // 2. Initialize Client
        const genAI = new GoogleGenerativeAI(apiKey);

        // 3. Try to get the specific model
        const modelName = 'gemini-2.5-flash';
        console.log(`Testing access to ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });

        // 4. Run a test generation
        console.log('Attempting to generate content...');
        const result = await model.generateContent('Hello, are you functional?');
        const response = await result.response;
        const text = response.text();

        console.log('\n🎉 SUCCESS! You have access to gemini-2.0-flash-exp.');
        console.log('Response:', text);

    } catch (error: any) {
        console.error('\n❌ ACCESS DENIED or MODEL NOT FOUND.');
        console.error('Error details:', error.message);

        if (error.message.includes('404') || error.message.includes('not found')) {
            console.log('\nPossible reasons:');
            console.log('1. Your API key does not have access to the experimental model.');
            console.log('2. The model name is incorrect (it might be "gemini-2.0-flash-exp" or similar).');
            console.log('3. You need to join the waitlist or enable it in Google AI Studio.');
        }
    }
}

checkModel();
