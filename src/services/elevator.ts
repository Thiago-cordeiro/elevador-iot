import { elevatorConfig } from '@/config/elevator';
import { createElevatorSimulator, type ElevatorStatus } from './elevator-simulator';

const simulator = createElevatorSimulator(elevatorConfig.floors, elevatorConfig.travelTimePerFloorMs);

async function request(path: string, init?: RequestInit) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(`${elevatorConfig.apiUrl}${path}`, {
      ...init,
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`API respondeu com HTTP ${response.status}.`);
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

export async function getElevatorStatus(): Promise<ElevatorStatus> {
  if (elevatorConfig.simulation) return simulator.getStatus();

  const data = JSON.parse(await request(elevatorConfig.statusPath));
  if (
    !data ||
    !elevatorConfig.floors.includes(data.currentFloor) ||
    (data.targetFloor !== null && !elevatorConfig.floors.includes(data.targetFloor))
  ) {
    throw new Error('Resposta de status inválida.');
  }
  return {
    currentFloor: data.currentFloor,
    targetFloor: data.targetFloor === data.currentFloor ? null : data.targetFloor,
  };
}

export async function moveElevator(floor: number): Promise<void> {
  if (!elevatorConfig.floors.includes(floor)) throw new Error('Andar não configurado.');
  if (elevatorConfig.simulation) {
    simulator.moveTo(floor);
    return;
  }
  await request(elevatorConfig.movePath, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ floor }),
  });
}
