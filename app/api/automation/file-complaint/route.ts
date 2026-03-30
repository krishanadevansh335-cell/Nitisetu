import { NextRequest, NextResponse } from 'next/server';
import { automationService, ComplaintDetails } from '@/lib/automation-service';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const details: ComplaintDetails = body;

        // Basic validation
        if (!details.name || !details.email || !details.mobile || !details.incidentDate || !details.incidentDescription) {
            return NextResponse.json(
                { success: false, message: 'Missing required complaint details' },
                { status: 400 }
            );
        }

        // Trigger automation
        const result = await automationService.fileCyberComplaint(details);

        if (result.success) {
            return NextResponse.json(result);
        } else {
            return NextResponse.json(result, { status: 500 });
        }

    } catch (error: any) {
        console.error('Automation API Error:', error);
        return NextResponse.json(
            { success: false, message: error.message || 'Internal Server Error' },
            { status: 500 }
        );
    }
}
