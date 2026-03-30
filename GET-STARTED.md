# 🚀 Get Started in 3 Minutes

Follow these simple steps to get NitiSetu running with Google's FREE Gemini API.

## Step 1: Get Your FREE Gemini API Key

1. **Open this link:** https://makersuite.google.com/app/apikey
2. **Sign in** with your Google account.
3. **Click "Create API Key"**.
4. **Copy the key** (it starts with `AIza...`).

## Step 2: Add the Key to Your `.env` File

1. **Open the `.env.local` file** in your project (create it if it doesn't exist, by copying `.env.example`).
2. **Replace** `your-gemini-key-here` with your actual key:

```env
GEMINI_API_KEY=AIzaSy...paste-your-key-here
ACTIVE_MODEL=gemini-1.5-flash
```

3. **Save the file**.

## Step 3: Restart Your Server

1. **Stop the current server** (press `Ctrl+C` in the terminal).
2. **Start it again**:

   ```bash
   npm run dev
   ```

## Step 4: Test It!

1. **Open your browser** to http://localhost:3000.
2. **Enter a legal scenario** in the text box.
3. **Click "Analyze Scenario"**.
4. **See the AI analysis!**

## ✅ That's It!

Your application is now working with Google's FREE Gemini API.

## ❓ Having Issues?

- Make sure you copied the **ENTIRE API key**.
- Make sure the key starts with `AIza`.
- Make sure you saved the `.env.local` file.
- Make sure you restarted the server after changing `.env.local`.