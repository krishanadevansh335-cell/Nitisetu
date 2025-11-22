# Design Document

## Overview

NitiSetu is a Next.js 14 application using the App Router architecture, TypeScript, and TailwindCSS. The application follows a client-server architecture where the frontend handles user interaction and display, while the backend API routes manage AI integration, rate limiting, and business logic. The system is designed to be stateless, serverless-ready, and deployable on Vercel.

## Architecture

### High-Level Architecture

```
┌─────────────┐
│ User Browser│
└──────┬──────┘
       │ HTTPS
       ▼
┌─────────────────┐
│ Next.js Frontend│
└────────┬────────┘
         │ POST /api/analyze
         ▼
┌─────────────────┐
│   API Routes    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐      ┌──────────────┐
│  Rate Limiter   │─────▶│ Denied (429) │
└────────┬────────┘      └──────────────┘
         │ Allowed
         ▼
┌─────────────────────┐
│ AI Service Wrapper  │
└──────────┬──────────┘
           │ System Prompt + Scenario
           ▼
┌─────────────────────┐
│    OpenAI API       │
└──────────┬──────────┘
           │ Structured Analysis
           ▼
┌─────────────────────┐
│   JSON Response     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Rendered UI        │
└─────────────────────┘
```

### Technology Stack

- **Frontend Framework**: Next.js 14 with App Router
- **Language**: TypeScript (strict mode)
- **Styling**: TailwindCSS with custom configuration
- **AI Provider**: OpenAI API (GPT-4 or specified model)
- **Deployment**: Vercel (serverless functions)
- **Runtime**: Node.js 18+

### Design Principles

1. **Stateless**: No user data persistence; all processing in-memory
2. **Security-First**: Input sanitization, rate limiting, API key protection
3. **Responsive**: Mobile-first design approach
4. **Accessible**: WCAG AA compliance for contrast and navigation
5. **Multilingual**: Dynamic language detection and response

## Components and Interfaces

### Frontend Components

#### 1. Page Component (`app/page.tsx`)
- Main application page
- Manages scenario input state
- Handles form submission
- Displays loading states and results

#### 2. ScenarioInput Component
```typescript
interface ScenarioInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  error?: string;
}
```
- Textarea for scenario input
- Character count display
- Submit button with loading state
- Client-side validation feedback

#### 3. AnalysisDisplay Component
```typescript
interface AnalysisDisplayProps {
  analysis: AnalysisResult;
  language: string;
}

interface AnalysisResult {
  languageNote: string;
  scenarioSummary: string;
  applicableLaws: Law[];
  defensesAndRights: Defense[];
  mitigationOptions: string[];
  informationGaps: string[];
  disclaimer: string;
}
```
- Structured display of analysis results
- Collapsible sections for better UX
- Formatted text with proper spacing
- Prominent disclaimer display

#### 4. Header Component
- Application branding
- Tagline
- Language indicator (optional)

#### 5. Footer Component
- Persistent disclaimer
- Privacy notice
- Contact/about links (optional)

#### 6. ErrorBoundary Component
- Catches React errors
- Displays user-friendly error messages
- Logs errors for debugging

### Backend API Routes

#### 1. POST `/api/analyze`

**Request Interface**:
```typescript
interface AnalyzeRequest {
  scenario: string;
}
```

**Response Interface**:
```typescript
interface AnalyzeResponse {
  success: boolean;
  data?: {
    analysis: string; // Raw AI response
    detectedLanguage: string;
  };
  error?: {
    message: string;
    code: string;
  };
  rateLimit?: {
    limit: number;
    remaining: number;
    reset: number;
  };
}
```

**Processing Flow**:
1. Validate request body
2. Check rate limit
3. Sanitize input
4. Detect language (basic heuristic)
5. Call AI service
6. Parse and validate AI response
7. Return structured response

#### 2. GET `/api/health`
- Simple health check endpoint
- Returns service status
- Used for monitoring

### AI Service Integration

#### AIService Class
```typescript
class AIService {
  private apiKey: string;
  private model: string;
  private systemPrompt: string;
  
  async analyzeScenario(scenario: string): Promise<string>;
  private buildMessages(scenario: string): ChatMessage[];
  private callOpenAI(messages: ChatMessage[]): Promise<string>;
  private retryWithBackoff<T>(fn: () => Promise<T>, maxRetries: number): Promise<T>;
}
```

**System Prompt** (embedded in AIService):
```
You are NitiSetu Legal Insight Agent, an AI system that analyzes user-provided scenarios under Indian law and generates informational insights only. You do not provide legal advice.

Your role:
- Identify possible applicable laws, sections, and liabilities under Indian law
- Identify possible defenses, rights, and procedural protections
- Provide risk-mitigation strategies
- Respond in the SAME language as the user input
- NEVER invent legal sections or cases
- Always include: "This is informational and not legal advice"

Output Format:
Language Note: (Detected language → Responding in same language)
Scenario Summary: (One-paragraph restatement)
Possible Applicable Laws / Offences:
- Section / Act
- Why it may apply
Possible Defenses / Rights / Protections:
- Procedural protections
- Constitutional rights
- Statutory defences
Practical Mitigation Options (Non-advice):
- Steps the user may consider
Information Gaps:
- What missing facts would change the assessment
Disclaimer: This analysis is for informational purposes only and not legal advice.
```

### Rate Limiting

#### RateLimiter Class
```typescript
interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

class RateLimiter {
  private store: Map<string, RateLimitEntry>;
  
  check(identifier: string): RateLimitResult;
  private cleanup(): void;
}

interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  reset: number;
}
```

**Implementation**:
- In-memory Map for serverless compatibility
- Rolling window algorithm
- IP-based identification (from request headers)
- Automatic cleanup of expired entries

## Data Models

### TypeScript Interfaces

```typescript
// Client-side state
interface AppState {
  scenario: string;
  isLoading: boolean;
  result: AnalysisResult | null;
  error: string | null;
}

// API types
interface Law {
  section: string;
  act: string;
  explanation: string;
}

interface Defense {
  type: string;
  description: string;
}

// Configuration
interface AppConfig {
  openaiApiKey: string;
  openaiModel: string;
  rateLimitMax: number;
  rateLimitWindowMs: number;
  maxScenarioLength: number;
  minScenarioLength: number;
}

// Error types
enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  AI_SERVICE_ERROR = 'AI_SERVICE_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}
```

## Error Handling

### Error Handling Strategy

1. **Client-Side Validation**
   - Immediate feedback for empty/short/long inputs
   - Character count warnings
   - Network error detection

2. **API-Level Error Handling**
   - Try-catch blocks around all async operations
   - Specific error types for different failure modes
   - Sanitized error messages for users
   - Detailed logging for developers

3. **AI Service Error Handling**
   - Retry logic with exponential backoff
   - Timeout handling (60s)
   - API key validation
   - Response parsing errors

4. **Error Response Format**
```typescript
interface ErrorResponse {
  success: false;
  error: {
    message: string; // User-friendly message
    code: ErrorCode;
  };
}
```

### Error Messages

- **Validation**: "Please provide a scenario between 10 and 5000 characters"
- **Rate Limit**: "You've reached the request limit. Please try again in X minutes"
- **AI Service**: "Unable to process your request. Please try again"
- **Network**: "Connection error. Please check your internet connection"
- **Unknown**: "An unexpected error occurred. Please try again later"

## Testing Strategy

### Unit Tests
- Input validation functions
- Rate limiter logic
- AI service wrapper (mocked OpenAI calls)
- Utility functions (sanitization, language detection)

### Integration Tests
- API route end-to-end flow
- Error handling scenarios
- Rate limiting behavior

### Component Tests
- React component rendering
- User interaction flows
- Loading and error states

### Manual Testing Checklist
- [ ] Submit scenarios in multiple Indian languages
- [ ] Test rate limiting (exceed 10 requests)
- [ ] Test with very long/short inputs
- [ ] Test on mobile, tablet, desktop
- [ ] Test with network disconnected
- [ ] Verify disclaimer appears everywhere
- [ ] Check accessibility with screen reader
- [ ] Test deployment on Vercel

## Security Considerations

### Input Sanitization
- Remove HTML tags
- Escape special characters
- Limit input length
- Validate character encoding

### API Key Protection
- Store in environment variables only
- Never expose in client-side code
- Never log API keys
- Use Vercel environment variables in production

### Rate Limiting
- Prevent abuse and excessive costs
- IP-based tracking
- Consider adding CAPTCHA for repeated violations

### HTTPS Only
- Enforce HTTPS in production
- Set secure headers (CSP, HSTS)

### Privacy
- No data persistence
- No logging of user scenarios
- Clear privacy notice

## Deployment Architecture

### Vercel Deployment

```
nitisetu/
├── app/
│   ├── api/
│   │   └── analyze/
│   │       └── route.ts (Serverless Function)
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── lib/
│   ├── ai-service.ts
│   ├── rate-limiter.ts
│   └── utils.ts
├── public/
├── .env.local (local development)
├── .env.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

### Environment Variables
```
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4
RATE_LIMIT_MAX=10
RATE_LIMIT_WINDOW_MS=3600000
```

### Vercel Configuration
- Automatic HTTPS
- Serverless function deployment
- Environment variable management
- Edge network CDN for static assets

## Performance Considerations

### Frontend Optimization
- Code splitting (automatic with Next.js App Router)
- Lazy loading for heavy components
- Optimized images (next/image)
- Minimal JavaScript bundle

### Backend Optimization
- Efficient rate limiter with cleanup
- Connection pooling (if needed)
- Response streaming (for long AI responses)
- Caching headers for static assets

### AI Service Optimization
- Appropriate model selection (balance cost/quality)
- Token limit management
- Timeout configuration
- Retry strategy

## Internationalization (i18n)

### Language Detection
- Simple heuristic based on Unicode ranges
- Fallback to English if detection fails
- Pass detected language to AI for response

### UI Language Support
- Static UI text in English (primary)
- Future: Add i18n library for UI translations
- AI responses automatically in user's language

### Supported Languages
All 22 official Indian languages plus English:
- Hindi, Bengali, Telugu, Marathi, Tamil, Urdu, Gujarati, Kannada, Malayalam, Odia, Punjabi, Assamese, Maithili, Sanskrit, Konkani, Nepali, Manipuri, Bodo, Dogri, Kashmiri, Santali, Sindhi, English

## Accessibility

### WCAG AA Compliance
- Color contrast ratios ≥ 4.5:1 for normal text
- Color contrast ratios ≥ 3:1 for large text
- Keyboard navigation support
- Screen reader compatibility
- Focus indicators
- Semantic HTML
- ARIA labels where needed

### Responsive Design
- Mobile-first approach
- Breakpoints: 640px (sm), 768px (md), 1024px (lg), 1280px (xl)
- Touch-friendly targets (min 44x44px)
- Readable font sizes on all devices

## Future Enhancements

### Phase 2 Considerations
- User authentication and accounts
- Scenario history (with user consent)
- PDF export of analysis
- Multi-turn conversations
- Citation links to actual legal texts
- Admin dashboard for monitoring
- Analytics and usage metrics
- A/B testing for UI improvements
- Support for document upload (extract scenario from documents)
