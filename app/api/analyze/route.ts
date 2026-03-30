import { NextRequest, NextResponse } from 'next/server';
import { aiService } from '@/lib/ai-service';
import { automationService } from '@/lib/automation-service';
import { rateLimit } from '@/lib/rate-limit';

// Define response types
type AnalysisResponse = {
  success: boolean;
  data?: {
    analysis: string;
    detectedLanguage: string;
    automationResult?: any;
  };
  error?: {
    code: string;
    message: string;
  };
};

// Simple in-memory rate limiting
const limiter = rateLimit({
  interval: 60 * 1000, // 60 seconds
  uniqueTokenPerInterval: 500, // Max 500 users per second
});

export async function POST(request: NextRequest) {
  try {
    // Rate Limiting
    try {
      await limiter.check(request, 10, 'CACHE_TOKEN'); // 10 requests per minute
    } catch {
      return NextResponse.json(
        { success: false, error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Rate limit exceeded. Please try again later.' } },
        { status: 429 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'Invalid JSON' } },
        { status: 400 }
      );
    }

    const { messages } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'Messages array is required' } },
        { status: 400 }
      );
    }

    // Get the last user message for validation
    const lastUserMessage = messages[messages.length - 1];
    if (lastUserMessage.role !== 'user') {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'Last message must be from user' } },
        { status: 400 }
      );
    }

    const scenario = lastUserMessage.content;

    // Input Validation
    if (!scenario || typeof scenario !== 'string') {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'Invalid scenario format' } },
        { status: 400 }
      );
    }

    if (scenario.length > 5000) {
      return NextResponse.json(
        { success: false, error: { code: 'INPUT_TOO_LONG', message: 'Scenario exceeds 5000 characters' } },
        { status: 400 }
      );
    }

    // Call AI Service with Streaming
    const stream = await aiService.streamScenario(messages);

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } },
      { status: 500 }
    );
  }
}
