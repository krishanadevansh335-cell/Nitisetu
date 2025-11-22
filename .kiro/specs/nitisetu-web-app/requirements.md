# Requirements Document

## Introduction

NitiSetu is a multilingual AI-powered web application that analyzes user-provided legal scenarios under Indian law and provides informational analysis. The system identifies possible applicable laws, liabilities, rights, defenses, and procedural protections, responding in the user's input language. The application explicitly provides information only and does not constitute legal advice.

## Glossary

- **NitiSetu System**: The complete web application including frontend UI, backend API, and AI integration
- **Legal Analysis Agent**: The AI component that processes legal scenarios and generates structured analysis
- **User Scenario**: A textual description of a legal situation provided by the user
- **Structured Output**: The formatted legal analysis containing applicable laws, defenses, protections, and disclaimers
- **Language Detection Module**: The component that identifies the user's input language
- **API Gateway**: The backend service that handles requests between the frontend and AI provider
- **Official Indian Languages**: The 22 languages recognized in the Eighth Schedule of the Indian Constitution

## Requirements

### Requirement 1

**User Story:** As a user, I want to input my legal scenario in any official Indian language, so that I can receive analysis in my preferred language

#### Acceptance Criteria

1. WHEN a user enters text in the scenario input field, THE NitiSetu System SHALL accept input in any of the 22 official Indian languages plus English
2. THE NitiSetu System SHALL detect the language of the user input automatically
3. WHEN the user submits a scenario, THE NitiSetu System SHALL preserve the detected language for response generation
4. THE NitiSetu System SHALL display the input field with a minimum capacity of 500 characters
5. WHEN the input field is empty, THE NitiSetu System SHALL display placeholder text indicating the user should describe their legal scenario

### Requirement 2

**User Story:** As a user, I want to receive structured legal analysis, so that I can understand possible laws, defenses, and protections relevant to my scenario

#### Acceptance Criteria

1. WHEN the Legal Analysis Agent completes processing, THE NitiSetu System SHALL display output in the following structure: Language Note, Scenario Summary, Possible Applicable Laws, Possible Defenses/Rights/Protections, Practical Mitigation Options, Information Gaps, and Disclaimer
2. THE NitiSetu System SHALL render each section of the Structured Output with clear visual separation
3. THE NitiSetu System SHALL display the Structured Output in the same language as the user input
4. WHEN displaying applicable laws, THE NitiSetu System SHALL present each law with its section number and brief explanation
5. THE NitiSetu System SHALL ensure the disclaimer "This is informational and not legal advice" appears prominently in every response

### Requirement 3

**User Story:** As a user, I want the system to validate my input, so that I receive meaningful analysis and avoid errors

#### Acceptance Criteria

1. WHEN a user attempts to submit an empty scenario, THE NitiSetu System SHALL display an error message and prevent submission
2. WHEN a user enters a scenario shorter than 10 characters, THE NitiSetu System SHALL display a warning that more detail is needed
3. WHEN a user enters a scenario longer than 5000 characters, THE NitiSetu System SHALL display an error message indicating the maximum length
4. THE NitiSetu System SHALL sanitize user input to prevent injection attacks before processing
5. WHEN input validation fails, THE NitiSetu System SHALL display specific error messages indicating the validation issue

### Requirement 4

**User Story:** As a system administrator, I want the application to integrate securely with the OpenAI API, so that legal analysis can be generated reliably

#### Acceptance Criteria

1. WHEN the API Gateway receives a valid scenario request, THE NitiSetu System SHALL call the OpenAI API with the Legal Analysis Agent system prompt
2. THE NitiSetu System SHALL store the OpenAI API key in environment variables and never expose it to the frontend
3. WHEN the OpenAI API call fails, THE NitiSetu System SHALL retry up to 2 times with exponential backoff
4. IF all retry attempts fail, THEN THE NitiSetu System SHALL return a user-friendly error message
5. THE NitiSetu System SHALL set a timeout of 60 seconds for OpenAI API calls

### Requirement 5

**User Story:** As a user, I want a clean and intuitive interface, so that I can easily navigate and use the application

#### Acceptance Criteria

1. THE NitiSetu System SHALL display a responsive layout that works on desktop, tablet, and mobile devices
2. THE NitiSetu System SHALL use a color scheme that ensures text readability with minimum WCAG AA contrast ratios
3. WHEN the page loads, THE NitiSetu System SHALL display the application name, tagline, and input area within 2 seconds
4. THE NitiSetu System SHALL provide visual feedback when processing a scenario (loading indicator)
5. WHEN displaying results, THE NitiSetu System SHALL use typography and spacing that enhances readability

### Requirement 6

**User Story:** As a system administrator, I want rate limiting implemented, so that the system is protected from abuse and excessive API costs

#### Acceptance Criteria

1. THE NitiSetu System SHALL limit each IP address to 10 requests per hour
2. WHEN a user exceeds the rate limit, THE NitiSetu System SHALL return an HTTP 429 status code with a clear message
3. THE NitiSetu System SHALL include rate limit information in response headers (limit, remaining, reset time)
4. THE NitiSetu System SHALL reset rate limits on an hourly rolling window basis
5. WHERE an authenticated user exists, THE NitiSetu System SHALL apply rate limits per user account instead of IP address

### Requirement 7

**User Story:** As a user, I want to see a persistent disclaimer, so that I understand the limitations of the information provided

#### Acceptance Criteria

1. THE NitiSetu System SHALL display the disclaimer "NitiSetu provides informational analysis only and is not legal advice" on every page
2. THE NitiSetu System SHALL include the disclaimer in the footer of the application
3. WHEN displaying analysis results, THE NitiSetu System SHALL include the disclaimer at the end of the Structured Output
4. THE NitiSetu System SHALL style the disclaimer to be visually distinct and easily noticeable
5. THE NitiSetu System SHALL display the disclaimer in the same language as the user interface

### Requirement 8

**User Story:** As a developer, I want comprehensive error handling, so that users receive helpful feedback when issues occur

#### Acceptance Criteria

1. WHEN any error occurs in the API Gateway, THE NitiSetu System SHALL log the error with timestamp, request ID, and error details
2. THE NitiSetu System SHALL never expose internal error details or stack traces to users
3. WHEN a network error occurs, THE NitiSetu System SHALL display a message indicating connectivity issues
4. WHEN the AI service is unavailable, THE NitiSetu System SHALL display a message indicating temporary unavailability
5. THE NitiSetu System SHALL provide a generic error message for unexpected errors while logging full details server-side

### Requirement 9

**User Story:** As a developer, I want the application to be deployable on Vercel, so that deployment and scaling are simplified

#### Acceptance Criteria

1. THE NitiSetu System SHALL be configured with a vercel.json file or equivalent configuration
2. THE NitiSetu System SHALL use environment variables for all configuration values
3. THE NitiSetu System SHALL include a README with deployment instructions
4. THE NitiSetu System SHALL be structured to support serverless function deployment
5. WHEN deployed, THE NitiSetu System SHALL serve the application over HTTPS

### Requirement 10

**User Story:** As a user, I want the system to handle my data safely, so that my privacy is protected

#### Acceptance Criteria

1. THE NitiSetu System SHALL not store user scenarios in any database or persistent storage
2. THE NitiSetu System SHALL not log user scenario content in application logs
3. THE NitiSetu System SHALL process all requests in memory only
4. THE NitiSetu System SHALL include a privacy notice indicating that scenarios are not stored
5. THE NitiSetu System SHALL transmit all data over encrypted connections (HTTPS)
