# NitiSetu - AI-Powered Legal Information Assistant

NitiSetu is a multilingual AI-powered web application that analyzes user-provided legal scenarios under Indian law and provides informational analysis. The system identifies possible applicable laws, liabilities, rights, defenses, and procedural protections, responding in the user's input language.

## 🚨 Important Legal Disclaimer

**NitiSetu provides informational analysis only and is NOT legal advice.** The information provided by this application:

- Is for educational and informational purposes only
- Should not be relied upon as legal advice
- Does not create an attorney-client relationship
- May not be accurate, complete, or up-to-date
- Should not substitute consultation with qualified legal professionals

**Always consult with qualified legal professionals for legal advice specific to your situation.**

## ✨ Features

- **Multilingual Support**: Accepts input and responds in all 22 official Indian languages plus English
- **AI-Powered Analysis**: Uses advanced AI to analyze legal scenarios under Indian law
- **Structured Output**: Provides organized analysis including:
  - Applicable laws and sections
  - Possible defenses and rights
  - Procedural protections
  - Practical mitigation options
  - Information gaps
- **Privacy-Focused**: No data persistence - scenarios are processed in memory only
- **Rate Limited**: Prevents abuse with configurable request limits
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop
- **Accessibility**: WCAG AA compliant with keyboard navigation and screen reader support
- **Security**: Input sanitization, HTTPS enforcement, and secure API key handling

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version 18.0.0 or higher ([Download Node.js](https://nodejs.org/))
- **npm**: Comes with Node.js (or use yarn/pnpm as alternatives)
- **AI API Key**: Choose one:
  - **Google Gemini** (FREE, recommended): [Get API Key](https://makersuite.google.com/app/apikey)
  - **OpenAI** (requires billing): [Get API Key](https://platform.openai.com/api-keys)

### Checking Your Node.js Version

```bash
node --version
npm --version
```

If you need to upgrade Node.js, visit [nodejs.org](https://nodejs.org/) or use a version manager like [nvm](https://github.com/nvm-sh/nvm).

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <your-repository-url>
cd nitisetu

# Install dependencies
npm install
```

### 2. Get Your FREE Gemini API Key (Recommended)

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API key (starts with `AIza...`)

### 3. Environment Setup

```bash
# Copy the example environment file
cp .env.example .env.local
```

Edit `.env.local` and add your Gemini API key:

```env
# For Google Gemini (FREE)
OPENAI_API_KEY=AIzaSy...your-gemini-key-here
OPENAI_MODEL=gemini-pro

# OR for OpenAI (requires billing)
# OPENAI_API_KEY=sk-...your-openai-key-here
# OPENAI_MODEL=gpt-3.5-turbo
```

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

> **Note:** See [GEMINI-SETUP.md](./GEMINI-SETUP.md) for detailed Gemini setup instructions.

## 🛠️ Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build the application for production |
| `npm run start` | Start the production server (requires build first) |
| `npm run lint` | Run ESLint to check code quality |
| `npm run test` | Run tests once |
| `npm run test:watch` | Run tests in watch mode |

### Development Workflow

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Make your changes** to the code in the `app/`, `components/`, or `lib/` directories

3. **Test your changes** by visiting [http://localhost:3000](http://localhost:3000)

4. **Run tests** to ensure everything works:
   ```bash
   npm run test
   ```

5. **Check code quality:**
   ```bash
   npm run lint
   ```

### Project Structure

```
nitisetu/
├── app/                    # Next.js App Router pages and API routes
│   ├── api/
│   │   └── analyze/        # Legal analysis API endpoint
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout component
│   └── page.tsx            # Home page component
├── components/             # Reusable React components
│   ├── AnalysisDisplay.tsx # Displays analysis results
│   ├── ErrorBoundary.tsx   # Error handling component
│   ├── Footer.tsx          # Footer with disclaimer
│   ├── Header.tsx          # Application header
│   └── ScenarioInput.tsx   # Input form component
├── lib/                    # Utility functions and services
│   ├── ai-service.ts       # OpenAI API integration
│   ├── config.ts           # Environment configuration
│   ├── rate-limiter.ts     # Rate limiting implementation
│   └── utils.ts            # General utility functions
├── types/                  # TypeScript type definitions
│   └── index.ts            # Shared interfaces and types
├── .env.example            # Environment variables template
├── .env.local              # Your local environment (create this)
├── next.config.js          # Next.js configuration
├── tailwind.config.ts      # TailwindCSS configuration
└── tsconfig.json           # TypeScript configuration
```

## 🌍 Environment Variables

### Required Configuration

| Variable | Description | Example | Required |
|----------|-------------|---------|----------|
| `OPENAI_API_KEY` | Your OpenAI API key for accessing GPT models | `sk-proj-...` | ✅ Yes |

### Optional Configuration (with defaults)

| Variable | Description | Default | Example |
|----------|-------------|---------|---------|
| `OPENAI_MODEL` | OpenAI model for legal analysis | `gpt-4` | `gpt-3.5-turbo` |
| `RATE_LIMIT_MAX` | Max requests per IP per window | `10` | `20` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window (milliseconds) | `3600000` | `900000` |
| `MAX_SCENARIO_LENGTH` | Maximum input length (characters) | `5000` | `3000` |
| `MIN_SCENARIO_LENGTH` | Minimum input length (characters) | `10` | `20` |
| `OPENAI_TIMEOUT_MS` | API request timeout (milliseconds) | `60000` | `30000` |
| `MAX_RETRY_ATTEMPTS` | Max API retry attempts | `2` | `3` |

### Getting Your OpenAI API Key

1. **Create an OpenAI Account:**
   - Go to [OpenAI Platform](https://platform.openai.com)
   - Sign up or log in to your account

2. **Generate an API Key:**
   - Navigate to "API Keys" in the sidebar
   - Click "Create new secret key"
   - Give it a descriptive name (e.g., "NitiSetu Production")
   - Copy the key (starts with `sk-`)

3. **Set Usage Limits (Recommended):**
   - Go to "Usage limits" in your OpenAI dashboard
   - Set monthly spending limits to avoid unexpected charges
   - Monitor your usage regularly

4. **Security Best Practices:**
   - Keep your API key secure and never share it
   - Never commit API keys to version control
   - Use environment variables for all deployments
   - Rotate keys periodically for security

## 🚀 Deployment

### Deploy to Vercel (Recommended)

NitiSetu is optimized for deployment on Vercel with zero configuration:

#### Method 1: Deploy from GitHub (Recommended)

1. **Push your code to GitHub:**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Import project in Vercel:**
   - Go to [vercel.com](https://vercel.com) and sign in with GitHub
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will automatically detect it's a Next.js project

3. **Configure environment variables:**
   - In the import flow, add your environment variables
   - **Required:** `OPENAI_API_KEY` (your OpenAI API key)
   - **Optional:** Any other variables from the table above

4. **Deploy:**
   - Click "Deploy"
   - Vercel will build and deploy your application
   - You'll get a live URL (e.g., `https://nitisetu.vercel.app`)

#### Method 2: Deploy with Vercel CLI

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel
   ```
   Follow the prompts to configure your project.

4. **Set environment variables:**
   ```bash
   vercel env add OPENAI_API_KEY production
   ```
   Enter your OpenAI API key when prompted.

5. **Redeploy with environment variables:**
   ```bash
   vercel --prod
   ```

### Setting Environment Variables in Vercel

1. **Access Project Settings:**
   - Go to your [Vercel dashboard](https://vercel.com/dashboard)
   - Select your NitiSetu project
   - Click on "Settings" tab

2. **Add Environment Variables:**
   - Navigate to "Environment Variables" in the sidebar
   - Click "Add New"
   - Add each variable with its value

3. **Environment Scopes:**
   - **Production**: Used for your live site (`your-app.vercel.app`)
   - **Preview**: Used for branch deployments and pull requests
   - **Development**: Used with `vercel dev` command

4. **Required Variables for Production:**
   ```
   OPENAI_API_KEY=sk-your-actual-api-key-here
   ```

### Alternative Deployment Options

#### Deploy to Netlify

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify:**
   - Connect your GitHub repository to Netlify
   - Set build command: `npm run build`
   - Set publish directory: `.next`
   - Add environment variables in Netlify dashboard

#### Deploy to Railway

1. **Connect to Railway:**
   - Go to [railway.app](https://railway.app)
   - Connect your GitHub repository

2. **Configure environment variables:**
   - Add `OPENAI_API_KEY` in Railway dashboard
   - Railway will automatically detect and deploy your Next.js app

## 📊 Logging and Monitoring

NitiSetu implements structured logging with privacy protection to help monitor application health and troubleshoot issues.

### Logging Features

- **Structured JSON Logs**: All logs are output in JSON format for easy parsing and analysis
- **Request ID Tracing**: Each request gets a unique ID for tracking through the system
- **Log Levels**: Three levels of logging (ERROR, WARN, INFO) for different severity
- **PII Protection**: User scenarios and sensitive data are automatically excluded from logs
- **Context Preservation**: Non-sensitive metadata (timestamps, error types, status codes) is logged

### Log Levels

| Level | Purpose | Example Use Cases |
|-------|---------|-------------------|
| **ERROR** | Critical failures requiring attention | API failures, timeout errors, unexpected exceptions |
| **WARN** | Issues that don't prevent operation | Rate limit exceeded, validation failures, retry attempts |
| **INFO** | Normal operational events | Request received, language detected, successful completion |

### What Gets Logged

**Logged Information:**
- Request IDs for tracing
- Timestamps (ISO 8601 format)
- Error types and messages
- HTTP status codes
- Client IP addresses (for rate limiting)
- Request/response lengths (character counts)
- Model configuration
- Retry attempts and delays

**Never Logged (PII Protection):**
- User scenarios or input text
- AI analysis responses
- API keys or secrets
- Passwords or tokens
- Any user-identifiable content

### Viewing Logs

#### Local Development

Logs are output to the console when running the development server:

```bash
npm run dev
```

Example log output:
```json
{"level":"info","message":"[req_123_abc] Request received","timestamp":"2025-11-16T08:00:00.000Z","requestId":"req_123_abc","clientIP":"192.168.1.1","scenarioLength":250}
```

#### Production (Vercel)

1. **Real-time Logs:**
   - Go to your Vercel dashboard
   - Select your project
   - Navigate to "Functions" tab
   - View real-time logs as requests come in

2. **Log Filtering:**
   - Filter by log level (error, warn, info)
   - Search by request ID
   - Filter by time range

3. **Log Retention:**
   - Vercel retains logs based on your plan
   - Consider exporting logs to external services for long-term storage

### Monitoring Best Practices

1. **Set Up Alerts:**
   - Monitor error rates
   - Track API timeout frequency
   - Watch for rate limit violations

2. **Regular Review:**
   - Check logs daily for unusual patterns
   - Monitor OpenAI API usage and costs
   - Review error trends

3. **Request ID Tracing:**
   - Use request IDs to trace issues through the entire request lifecycle
   - Share request IDs with users for support inquiries

4. **External Logging Services (Optional):**
   - Consider integrating with services like:
     - Datadog
     - LogRocket
     - Sentry
     - New Relic

## 🔧 Troubleshooting

### Common Issues and Solutions

#### 1. "OpenAI API Error" or "AI Service Unavailable"

**Symptoms:**
- Users see error messages when submitting scenarios
- API returns 401 or 403 errors

**Solutions:**
- ✅ Verify `OPENAI_API_KEY` is set correctly in your deployment environment
- ✅ Check your OpenAI account has sufficient credits ([Usage Dashboard](https://platform.openai.com/usage))
- ✅ Ensure the API key has the correct permissions
- ✅ Check OpenAI service status at [status.openai.com](https://status.openai.com)
- ✅ Try regenerating your API key if it's old

#### 2. "Rate Limit Exceeded" Errors

**Symptoms:**
- Users get 429 errors after several requests
- Error message: "You've reached the request limit"

**Solutions:**
- ✅ This is expected behavior (10 requests per hour per IP by default)
- ✅ Adjust `RATE_LIMIT_MAX` environment variable if needed
- ✅ Consider implementing user authentication for per-user limits
- ✅ Monitor usage patterns and adjust limits accordingly

#### 3. Build Failures

**Symptoms:**
- Deployment fails during build process
- TypeScript or ESLint errors

**Solutions:**
- ✅ Run `npm run build` locally to identify issues:
  ```bash
  npm run build
  ```
- ✅ Check for TypeScript errors:
  ```bash
  npx tsc --noEmit
  ```
- ✅ Run linting:
  ```bash
  npm run lint
  ```
- ✅ Ensure all dependencies are in `package.json`
- ✅ Check Node.js version compatibility (requires 18+)

#### 4. Environment Variables Not Working

**Symptoms:**
- App behaves as if environment variables are not set
- Default values are used instead of configured values

**Solutions:**
- ✅ Verify variables are set in the correct environment (Production/Preview/Development)
- ✅ Check variable names match exactly (case-sensitive)
- ✅ Redeploy after adding new environment variables
- ✅ For local development, ensure `.env.local` exists and is not `.env`

#### 5. Local Development Issues

**Symptoms:**
- Development server won't start
- Hot reload not working
- API routes returning errors

**Solutions:**
- ✅ Ensure Node.js version is 18 or higher:
  ```bash
  node --version
  ```
- ✅ Clear Next.js cache:
  ```bash
  rm -rf .next
  npm run dev
  ```
- ✅ Reinstall dependencies:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```
- ✅ Check `.env.local` file exists and has correct format

#### 6. Performance Issues

**Symptoms:**
- Slow response times
- Timeouts on analysis requests

**Solutions:**
- ✅ Check OpenAI model configuration (gpt-3.5-turbo is faster than gpt-4)
- ✅ Adjust `OPENAI_TIMEOUT_MS` if needed
- ✅ Monitor OpenAI API response times
- ✅ Consider implementing request queuing for high traffic

## ⚡ Performance Optimizations

NitiSetu is optimized for production performance with the following features:

### Build Optimizations

- **Production Mode**: Automatic minification and optimization in production builds
- **Code Splitting**: Automatic code splitting for optimal bundle sizes
- **Tree Shaking**: Removes unused code from the final bundle
- **Console Removal**: Removes console.log statements in production (keeps errors and warnings)
- **Compression**: Gzip compression enabled for all responses

### Caching Strategy

- **Static Assets**: Cached for 1 year with immutable flag (`/_next/static/*`)
- **Public Assets**: Cached for 24 hours with revalidation (`/favicon.ico`)
- **API Routes**: No caching (always fresh data)
- **Image Optimization**: Automatic image optimization with AVIF and WebP formats

### Bundle Analysis

To analyze your bundle size and identify optimization opportunities:

```bash
npm run analyze
```

This will generate a detailed report of your bundle composition.

### Performance Metrics

Current production build metrics:
- **First Load JS**: ~92.9 kB (shared: 87.2 kB)
- **Main Page**: 5.68 kB
- **API Routes**: 0 B (serverless functions)

### Best Practices Implemented

1. **Minimal Dependencies**: Only essential packages included
2. **Serverless Functions**: API routes deployed as serverless functions for optimal scaling
3. **Static Generation**: Static pages pre-rendered at build time
4. **Image Optimization**: Next.js Image component configured for modern formats
5. **DNS Prefetching**: Enabled for faster external resource loading
6. **Memory Allocation**: Optimized function memory (1024 MB) for API routes

### Monitoring Performance

1. **Lighthouse Scores**: Run Lighthouse audits regularly
   ```bash
   # Install Lighthouse CLI
   npm install -g lighthouse
   
   # Run audit
   lighthouse https://your-app.vercel.app --view
   ```

2. **Vercel Analytics**: Enable Vercel Analytics in your dashboard for real-time performance monitoring

3. **Core Web Vitals**: Monitor LCP, FID, and CLS metrics in production

### Getting Help

#### 1. Check Application Logs

**For Vercel:**
- Go to your Vercel dashboard
- Navigate to "Functions" tab
- Check real-time logs for errors

**For local development:**
```bash
# Check console output when running
npm run dev

# Test API endpoint directly
curl -X POST http://localhost:3000/api/analyze \
     -H 