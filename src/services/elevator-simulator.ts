export type ElevatorStatus = {
  currentFloor: number;
  targetFloor: number | null;
};

export function createElevatorSimulator(
  floors: readonly number[],
  travelTimeMs = 1400,
  now: () => number = Date.now,
) {
  if (!floors.length || travelTimeMs <= 0) {
    throw new Error('Configure pelo menos um andar e um tempo de viagem positivo.');
  }

  let currentIndex = 0;
  let targetIndex = 0;
  let lastStepAt = now();

  function getStatus(): ElevatorStatus {
    const steps = Math.floor((now() - lastStepAt) / travelTimeMs);
    const distance = targetIndex - currentIndex;
    currentIndex += Math.sign(distance) * Math.min(Math.abs(distance), steps);
    lastStepAt += steps * travelTimeMs;
    return {
      currentFloor: floors[currentIndex],
      targetFloor: currentIndex === targetIndex ? null : floors[targetIndex],
    };
  }

  function moveTo(floor: number) {
    const nextIndex = floors.indexOf(floor);
    if (nextIndex === -1) throw new Error('Andar não configurado.');
    if (getStatus().targetFloor !== null) throw new Error('Elevador em movimento.');
    targetIndex = nextIndex;
    lastStepAt = now();
  }

  return { getStatus, moveTo };
}
