import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        // We have removed OpenAI TTS support.
        // Returning 503 (Service Unavailable) triggers the frontend to use browser-based TTS fallback.
        return NextResponse.json(
            { error: 'TTS_DISABLED', message: 'Server-side TTS is disabled. Using browser fallback.' },
            { status: 200 }
        );

    } catch (error) {
        console.error('TTS API Error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
