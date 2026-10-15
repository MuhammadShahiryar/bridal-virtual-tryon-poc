import { NextRequest, NextResponse } from 'next/server';
import { people, dresses, previewMode } from '@/lib/catalog';
import { getProvider, providerMode } from '@/lib/ai/service';
import { AppError } from '@/lib/errors';
import { apiError, privateHeaders } from '@/lib/api-response';
import { attachJobTicket, beginSubmission, guardOrigin, readBoundedJson } from '@/lib/security/request-guard';
import { submitSchema } from '@/types/tryon';
export const runtime = 'nodejs';
export const maxDuration = 30;
export async function POST(request: NextRequest) {
  let release: (() => void) | undefined;
  try {
    guardOrigin(request);
    const parsed = submitSchema.safeParse(await readBoundedJson(request));
    if (!parsed.success) throw new AppError('INVALID_REQUEST', 'Select a valid personId and dressId; additional fields are not accepted.');
    const person = people.find(item => item.id === parsed.data.personId);
    const dress = dresses.find(item => item.id === parsed.data.dressId);
    if (!person || !dress) throw new AppError('NOT_FOUND', 'The selected person or outfit is not in the demo catalog.', 404);
    // A page opened in free mock mode must never start a paid job after an operator
    // switches the server to live mode. Require agreement with the clicked UI.
    const mode = providerMode();
    if (request.headers.get('x-tryon-mode') !== mode) throw new AppError('MODE_CHANGED', 'The provider mode changed or was not confirmed. Reload the page before generating a look.', 409);
    const provider = getProvider();
    const submission = beginSubmission(request);
    release = submission.release;
    const result = await provider.submit({ person, dress, mode: previewMode(person) });
    const isMock = mode === 'mock';
    const response = NextResponse.json({ ...result, status: 'starting', isMock }, { status: 202, headers: privateHeaders });
    attachJobTicket(response, result.predictionId, isMock, request);
    response.cookies.set('bridal_session', submission.sessionId, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/api/try-on', maxAge: 86400 });
    return response;
  } catch (error) { return apiError(error); }
  finally { release?.(); }
}
