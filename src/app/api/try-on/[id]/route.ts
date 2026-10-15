import { NextRequest, NextResponse } from 'next/server';
import { apiError, privateHeaders } from '@/lib/api-response';
import { requireJobTicket } from '@/lib/security/request-guard';
import { getProvider, providerMode } from '@/lib/ai/service';
import { AppError } from '@/lib/errors';
export const runtime = 'nodejs';
export const maxDuration = 30;
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { isMock } = requireJobTicket(request, id);
    if (isMock !== (providerMode() === 'mock')) throw new AppError('MODE_CHANGED', 'The operator changed provider mode. Start a new demo session.', 409);
    const state = await getProvider().status(id);
    return NextResponse.json({ predictionId: id, ...state, isMock }, { headers: privateHeaders });
  } catch (error) { return apiError(error); }
}
