# Implementation Plan

- [x] 1. Initialize Next.js project with TypeScript and TailwindCSS





  - Create Next.js 14 app with App Router using `npx create-next-app@latest`
  - Configure TypeScript with strict mode enabled
  - Set up TailwindCSS with custom configuration
  - Create basic folder structure (app, components, lib, types)
  - Add .env.example file with required environment variables
  - _Requirements: 9.2, 9.3_

- [x] 2. Create core TypeScript types and interfaces





  - Define AnalysisResult, AnalysisRequest, AnalysisResponse interfaces
  - Define Law, Defense, AppState, AppConfig interfaces
  - Define ErrorCode enum and ErrorResponse interface
  - Define RateLimitResult and RateLimitConfig interfaces
  - Create types/index.ts as central export point
  - _Requirements: 2.1, 2.2, 3.5, 4.4, 6.2_

- [x] 3. Implement utility functions and helpers





  - Create input sanitization function (remove HTML, escape special chars)
  - Create input validation functions (length checks, empty checks)
  - Create basic language detection heuristic using Unicode ranges
  - Create error message formatter function
  - Add utility functions to lib/utils.ts
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 8.2_

- [x] 4. Build AI Service wrapper




  - [x] 4.1 Create AIService class in lib/ai-service.ts


    - Implement constructor with API key and model configuration
    - Embed the NitiSetu Legal Insight Agent system prompt
    - Create buildMessages method to format chat messages
    - _Requirements: 4.1, 4.2_



  - [x] 4.2 Implement OpenAI API integration

    - Create callOpenAI method with fetch to OpenAI chat completions endpoint
    - Add request timeout of 60 seconds
    - Parse and validate API responses
    - Handle API errors gracefully


    - _Requirements: 4.1, 4.5_


  - [x] 4.3 Add retry logic with exponential backoff

    - Implement retryWithBackoff method with max 2 retries
    - Use exponential backoff delays (1s, 2s)
    - Handle retry exhaustion with appropriate error
    - _Requirements: 4.3, 4.4_

  - [x] 4.4 Write unit tests for AI Service


    - Mock OpenAI API calls
    - Test retry logic with simulated failures
    - Test timeout handling
    - Test error scenarios
    - _Requirements: 4.3, 4.4, 8.1_

- [x] 5. Implement rate limiting system





  - [x] 5.1 Create RateLimiter class in lib/rate-limiter.ts


    - Implement in-memory Map-based storage
    - Create check method with rolling window algorithm
    - Implement automatic cleanup of expired entries
    - Return limit, remaining, and reset time in results
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x] 5.2 Add IP extraction utility


    - Extract IP from request headers (x-forwarded-for, x-real-ip)
    - Handle proxy scenarios
    - Fallback to connection remote address
    - _Requirements: 6.1_

  - [x] 5.3 Write unit tests for rate limiter


    - Test rate limit enforcement
    - Test rolling window behavior
    - Test cleanup mechanism
    - Test concurrent requests
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 6. Create API route for scenario analysis






  - [x] 6.1 Implement POST /api/analyze route

    - Set up route handler in app/api/analyze/route.ts
    - Parse and validate request body
    - Extract IP address for rate limiting
    - Call rate limiter and handle 429 responses
    - _Requirements: 3.1, 3.2, 3.3, 6.1, 6.2_


  - [x] 6.2 Integrate AI service in API route

    - Sanitize user input before processing
    - Call AIService.analyzeScenario with sanitized input
    - Handle AI service errors with appropriate error codes
    - Return structured JSON response
    - _Requirements: 4.1, 4.4, 8.1, 8.2_

 

  - [x] 6.3 Add comprehensive error handling





    - Wrap all operations in try-catch blocks
    - Map errors to appropriate ErrorCode values
    - Log errors server-side with request context
    - Return user-friendly error messages
    - Never expose internal details to client


    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

  - [x] 6.4 Add rate limit headers to responses




    - Include X-RateLimit-Limit header
    - Include X-RateLimit-Remaining header
    - Include X-RateLimit-Reset header
    - _Requirements: 6.3_

- [x] 7. Build frontend UI components






  - [x] 7.1 Create Header component

    - Display "NitiSetu" branding
    - Add tagline: "AI-Powered Legal Information Assistant"
    - Style with TailwindCSS
    - Make responsive for mobile/desktop
    - _Requirements: 5.3, 5.1_



  - [x] 7.2 Create Footer component

    - Display persistent disclaimer in prominent styling
    - Add privacy notice text
    - Style with TailwindCSS for visual distinction
    - Ensure WCAG AA contrast compliance
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 10.4_


  - [x] 7.3 Create ScenarioInput component

    - Build textarea with 500+ character capacity
    - Add character counter (current/max)
    - Implement submit button with loading state
    - Show validation errors inline
    - Add placeholder text
    - Style with TailwindCSS
    - _Requirements: 1.4, 1.5, 3.1, 3.2, 3.3, 5.4_


  - [x] 7.4 Create AnalysisDisplay component

    - Parse and structure AI response sections
    - Display Language Note, Scenario Summary, Applicable Laws, Defenses, Mitigation Options, Information Gaps
    - Render disclaimer prominently at the end
    - Use clear visual separation between sections
    - Style with proper typography and spacing
    - Make sections collapsible for better UX
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 5.5, 7.3_


  - [x] 7.5 Create ErrorBoundary component

    - Catch React rendering errors
    - Display user-friendly error UI
    - Log errors to console for debugging
    - Provide reset/retry option
    - _Requirements: 8.1, 8.2_

- [x] 8. Implement main page with state management







  - [x] 8.1 Create app/page.tsx with AppState

    - Set up React state for scenario, loading, result, error
    - Implement handleSubmit function to call /api/analyze
    - Handle loading states during API calls
    - Handle success and error responses
    - Update UI based on state changes
    - _Requirements: 1.1, 1.2, 1.3, 5.4, 8.3_



  - [x] 8.2 Add client-side validation





    - Validate input length before submission
    - Show immediate feedback for validation errors
    - Prevent submission of invalid inputs
    - Display specific error messages

    - _Requirements: 3.1, 3.2, 3.3, 3.5_


  - [x] 8.3 Integrate all components in page





    - Compose Header, ScenarioInput, AnalysisDisplay, Footer
    - Pass props and callbacks correctly
    - Wrap with ErrorBoundary
    - Ensure responsive layout
    - _Requirements: 5.1, 5.3_

- [x] 9. Configure TailwindCSS for accessibility and design





  - Extend theme with custom colors ensuring WCAG AA contrast
  - Configure typography plugin for better readability
  - Set up responsive breakpoints (sm, md, lg, xl)
  - Add focus-visible styles for keyboard navigation
  - Configure font families and sizes
  - _Requirements: 5.2, 5.5_

- [x] 10. Create app layout and global styles



























  - Implement app/layout.tsx with HTML structure
  - Add metadata (title, description)
  - Include global CSS imports
  - Set up font loading (if using custom fonts)
  - Add semantic HTML structure
  - _Requirements: 5.1, 5.3_

 - [x] 11. Set up environment configuration










  - Create .env.example with all required variables
  - Document each environment variable
  - Create lib/config.ts to load and validate env vars
  - Add validation for required variables
  - Set sensible defaults where appropriate
  - _Requirements: 4.2, 9.2_

- [x] 12. Add security headers and configurations





  - Configure next.config.js with security headers
  - Add Content-Security-Policy header
  - Add X-Content-Type-Options header
  - Add X-Frame-Options header
  - Configure HTTPS redirect in production
  - _Requirements: 10.5_

- [x] 13. Create deployment configuration





  - Create vercel.json (if needed for custom config)
  - Document deployment steps in README.md
  - Add instructions for setting environment variables in Vercel
  - Document how to deploy from GitHub
  - Add troubleshooting section
  - _Requirements: 9.1, 9.3, 9.4, 9.5_

- [x] 14. Write comprehensive README









  - Add project overview and features
  - Document prerequisites (Node.js version, API key)
  - Add installation instructions
  - Document environment variable setup
  - Add local development instructions
  - Add deployment instructions
  - Include troubleshooting section
  - Add disclaimer about legal advice
  - _Requirements: 9.3_

- [x] 15. Implement error handling and logging





  - Set up structured logging in API routes
  - Add request ID generation for tracing
  - Log errors with context (timestamp, request ID, error details)
  - Ensure no PII is logged (scenarios, user data)
  - Add log levels (error, warn, info)
  - _Requirements: 8.1, 10.2_

- [x] 16. Add loading states and user feedback





  - Implement loading spinner/indicator during API calls
  - Add success feedback after analysis completes
  - Show progress indication for long-running requests
  - Add smooth transitions between states
  - _Requirements: 5.4_

- [x] 17. Optimize for performance





  - Enable Next.js production optimizations
  - Add proper caching headers for static assets
  - Optimize images with next/image (if any)
  - Minimize bundle size by checking dependencies
  - Enable compression in production
  - _Requirements: 5.3_

- [-] 18. Final testing and validation



  - Test with scenarios in multiple Indian languages (Hindi, Tamil, Bengali, etc.)
  - Verify rate limiting works (make 11 requests to trigger limit)
  - Test with edge cases (empty input, very long input, special characters)
  - Test responsive design on mobile, tablet, desktop
  - Verify disclaimer appears on all pages and in all responses
  - Test error scenarios (network failure, AI service down)
  - Verify no data persistence (check no logs contain scenarios)
  - Test keyboard navigation and screen reader compatibility
  - Deploy to Vercel and test production build
  - _Requirements: All requirements_

- [x] 19. Enhance frontend visual design and aesthetics










  - Add modern gradient backgrounds and visual depth
  - Improve component styling with shadows, borders, and spacing
  - Enhance color palette with richer, more vibrant colors
  - Add smooth animations and transitions
  - Improve typography hierarchy and readability
  - Add visual polish to buttons, inputs, and interactive elements
  - Enhance the overall user experience with modern design patterns
  - _Requirements: 5.1, 5.2, 5.5_
