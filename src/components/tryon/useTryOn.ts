'use client';
import { useEffect, useRef, useState } from 'react';
import { ClientApiError, readApi } from '@/lib/client-api';
import { statusResponseSchema, submitResponseSchema, type StatusResponse, type SubmitResponse } from '@/types/tryon';
export const POLL_INTERVAL = 3000;
export const POLL_DEADLINE = 210_000;
type Phase = 'idle' | 'submitting' | 'polling' | 'completed' | 'failed' | 'paused';
export function useTryOn(isMock = true) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [job, setJob] = useState<SubmitResponse | null>(null);
  const [state, setState] = useState<StatusResponse | null>(null);
  const [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => { controller.current?.abort(); clearTimeout(timer.current); }, []);

  async function poll(current: SubmitResponse, signal: AbortSignal) {
    const deadline = Date.now() + POLL_DEADLINE;
    let failures = 0;
    const check = async () => {
      if (signal.aborted) return;
      if (Date.now() >= deadline) { setPhase('paused'); setError('This is taking longer than expected. Check the existing job again; a new generation has not been started.'); busy.current = false; return; }
      try {
        const result = await readApi(await fetch(`/api/try-on/${encodeURIComponent(current.predictionId)}`, { signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]), cache: 'no-store' }), statusResponseSchema);
        if (signal.aborted) return;
        if (result.predictionId !== current.predictionId || result.isMock !== current.isMock) throw new ClientApiError('The server returned a different prediction or provider mode. Reload the page or contact the operator.', 409);
        setState(result);
        failures = 0;
        if (result.status === 'completed') { setPhase('completed'); busy.current = false; return; }
        if (['failed', 'canceled', 'time_out'].includes(result.status)) { setPhase('failed'); setError(result.error || 'The generation did not complete.'); busy.current = false; return; }
      } catch (cause) {
        if (signal.aborted) return;
        failures++;
        if ((cause instanceof ClientApiError && [400, 401, 403, 404, 409].includes(cause.status)) || failures >= 4) {
          setPhase('paused'); setError(cause instanceof Error ? cause.message : 'Status is unavailable. Check this job again.'); busy.current = false; return;
        }
      }
      timer.current = setTimeout(check, Math.min(POLL_INTERVAL * 2 ** failures, 15000));
    };
    await check();
  }
  async function submit(personId: string, dressId: string) {
    if (busy.current) return;
    busy.current = true;
    controller.current?.abort(); clearTimeout(timer.current);
    const next = new AbortController(); controller.current = next;
    setPhase('submitting'); setError(''); setState(null); setJob(null);
    try {
      const result = await readApi(await fetch('/api/try-on', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-TryOn-Mode': isMock ? 'mock' : 'live' }, body: JSON.stringify({ personId, dressId }), signal: AbortSignal.any([next.signal, AbortSignal.timeout(30_000)]) }), submitResponseSchema);
      if (next.signal.aborted) return;
      if (result.isMock !== isMock) throw new ClientApiError('The provider mode changed. Contact the operator before submitting again.', 409);
      setJob(result); setPhase('polling'); await poll(result, next.signal);
    } catch (cause) {
      if (next.signal.aborted) return;
      setPhase('failed'); setError(cause instanceof ClientApiError ? cause.message : 'Submission could not be confirmed. Check with the demo operator before trying again; the provider may have received the request.'); busy.current = false;
    }
  }
  function retryStatus() {
    if (!job || busy.current) return;
    controller.current?.abort(); clearTimeout(timer.current);
    const next = new AbortController(); controller.current = next;
    busy.current = true; setError(''); setPhase('polling'); void poll(job, next.signal);
  }
  function leavePreview() {
    controller.current?.abort(); clearTimeout(timer.current); busy.current = false;
    setPhase('idle'); setJob(null); setState(null); setError('');
  }
  return { phase, job, state, error, submit, retryStatus, leavePreview, locked: ['submitting', 'polling', 'paused'].includes(phase) };
}
