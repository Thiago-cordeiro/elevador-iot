import assert from 'node:assert/strict';
import test from 'node:test';
import { createElevatorSimulator } from '../src/services/elevator-simulator.ts';

test('sobe pelos andares intermediários e depois desce', () => {
  let time = 0;
  const elevator = createElevatorSimulator([1, 2, 3], 1000, () => time);
  assert.deepEqual(elevator.getStatus(), { currentFloor: 1, targetFloor: null });
  elevator.moveTo(3);
  assert.deepEqual(elevator.getStatus(), { currentFloor: 1, targetFloor: 3 });
  time = 1000;
  assert.deepEqual(elevator.getStatus(), { currentFloor: 2, targetFloor: 3 });
  time = 2000;
  assert.deepEqual(elevator.getStatus(), { currentFloor: 3, targetFloor: null });
  elevator.moveTo(1);
  time = 3000;
  assert.deepEqual(elevator.getStatus(), { currentFloor: 2, targetFloor: 1 });
  time = 4000;
  assert.deepEqual(elevator.getStatus(), { currentFloor: 1, targetFloor: null });
});

test('suporta mais andares e retoma o status depois de ficar sem consultas', () => {
  let time = 0;
  const elevator = createElevatorSimulator([0, 1, 2, 3, 4, 5], 1000, () => time);
  time = 60000;
  elevator.moveTo(5);
  assert.equal(elevator.getStatus().currentFloor, 0);
  time = 90000;
  assert.deepEqual(elevator.getStatus(), { currentFloor: 5, targetFloor: null });
});

test('rejeita destino inexistente e novo comando durante uma viagem', () => {
  const elevator = createElevatorSimulator([1, 2, 3], 1000, () => 0);
  assert.throws(() => elevator.moveTo(4), /Andar não configurado/);
  elevator.moveTo(3);
  assert.throws(() => elevator.moveTo(2), /em movimento/);
  assert.deepEqual(elevator.getStatus(), { currentFloor: 1, targetFloor: 3 });
});

test('selecionar o andar atual mantém o elevador parado', () => {
  const elevator = createElevatorSimulator([1, 2, 3]);
  elevator.moveTo(1);
  assert.deepEqual(elevator.getStatus(), { currentFloor: 1, targetFloor: null });
});
