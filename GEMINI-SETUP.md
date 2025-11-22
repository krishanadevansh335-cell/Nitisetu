# Google Gemini Setup Guide

## Why Gemini?
- **FREE** - No billing required
- Generous free quota (60 requests per minute)
- Fast and reliable
- Great for development and testing

## Setup Steps

### 1. Get Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API key (starts with `AIza...`)

### 2. Update Your `.env` File

Replace the placeholder in your `.env` file:

```env
OPENAI_API_KEY=AIzaSy...your-actual-gemini-key-here
OPENAI_MODEL=gemini-pro
```

### 3. Restart Your Dev Server

Stop and restart your development server to pick up the new configuration:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

### 4. Test It!

Open your browser to `http://localhost:3000` and try analyzing a legal scenario.

## Available Gemini Models

- `gemini-pro` - Best balance of speed and quality (recommended)
- `gemini-1.5-pro` - Latest model with improved capabilities
- `gemini-1.5-flash` - Fastest, good for quick responses

## Switching Back to OpenAI

If you want to use OpenAI later:

1. Get an OpenAI API key from https://platform.openai.com/api-keys
2. Add billing to your OpenAI account
3. Update `.env`:
   ```env
   OPENAI_API_KEY=sk-proj-...your-openai-key
   OPENAI_MODEL=gpt-3.5-turbo
   ```

## Troubleshooting

### "API key not valid"
- Make sure you copied the entire key from Google AI Studio
- The key should start with `AIza`

### "Model not found"
- Use `gemini-pro` (not `gemini-1.0-pro`)
- Check the [Gemini models documentation](https://ai.google.dev/models/gemini)

### Still getting errors?
- Check the server logs in your terminal
- Make sure you restarted the dev server after changing `.env`
