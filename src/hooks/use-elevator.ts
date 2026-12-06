import { useEffect, useRef, useState } from 'react';

import { elevatorConfig } from '@/config/elevator';
import { getElevatorStatus, moveElevator } from '@/services/elevator';
import type { ElevatorStatus } from '@/services/elevator-simulator';

export function useElevator() {
  const [status, setStatus] = useState<ElevatorStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitting = useRef(false);
  const mounted = useRef(false);
  const revision = useRef(0);

  useEffect(() => {
    mounted.current = true;
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout>;

    async function poll() {
      const version = revision.current;
      try {
        if (!submitting.current) {
          const next = await getElevatorStatus();
          if (!cancelled && version === revision.current) {
            setStatus(next);
            setError(null);
          }
        }
      } catch {
        if (!cancelled && version === revision.current) {
          setError('Sem conexão. Tentando novamente…');
        }
      } finally {
        if (!cancelled) timeout = setTimeout(poll, elevatorConfig.pollIntervalMs);
      }
    }

    void poll();
    return () => {
      cancelled = true;
      mounted.current = false;
      clearTimeout(timeout);
    };
  }, []);

  async function selectFloor(floor: number) {
    if (!status || error || submitting.current || status.targetFloor !== null || floor === status.currentFloor) return;
    submitting.current = true;
    revision.current += 1;
    setIsSubmitting(true);
    setError(null);
    try {
      await moveElevator(floor);
      const next = await getElevatorStatus();
      if (mounted.current) setStatus(next);
    } catch {
      if (mounted.current) setError('Não foi possível confirmar o comando. Verificando conexão…');
    } finally {
      submitting.current = false;
      if (mounted.current) setIsSubmitting(false);
    }
  }

  return { status, error, isSubmitting, selectFloor };
}
