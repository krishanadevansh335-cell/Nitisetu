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