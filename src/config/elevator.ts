const apiUrl = process.env.EXPO_PUBLIC_ELEVATOR_API_URL?.trim().replace(/\/+$/, '') ?? '';

export const elevatorConfig = {
  // Em ordem crescente. Acrescente os próximos andares aqui.
  floors: [1, 2, 3] as readonly number[],
  apiUrl,
  simulation: apiUrl.length === 0,
  statusPath: '/status',
  movePath: '/move',
  pollIntervalMs: 750,
  travelTimePerFloorMs: 1400,
};
