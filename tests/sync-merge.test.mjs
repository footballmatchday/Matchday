import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { mergeRecordsById } = require('../data-merge.js');

test('combina nube y dispositivo sin duplicar IDs y conserva la copia local en conflictos', () => {
  const result = mergeRecordsById(
    [{ id: 'm1', team: 'nube' }, { id: 'm2', team: 'solo nube' }],
    [{ id: 'm1', team: 'dispositivo' }, { id: 'm3', team: 'solo dispositivo' }]
  );
  assert.deepEqual(result, [
    { id: 'm1', team: 'dispositivo' },
    { id: 'm2', team: 'solo nube' },
    { id: 'm3', team: 'solo dispositivo' }
  ]);
});

test('filtra registros de nube marcados como eliminados', () => {
  const result = mergeRecordsById(
    [{ id: 21, team: 'eliminado' }, { id: '22', team: 'conservado' }],
    [],
    ['21']
  );
  assert.deepEqual(result, [{ id: '22', team: 'conservado' }]);
});

test('no resucita registros eliminados aunque sigan presentes en la copia local', () => {
  const result = mergeRecordsById(
    [{ id: 'm1', team: 'eliminado en nube' }],
    [{ id: 'm1', team: 'copia local antigua' }, { id: 'm2', team: 'conservado' }],
    ['m1']
  );
  assert.deepEqual(result, [{ id: 'm2', team: 'conservado' }]);
});

test('mantiene separados los registros que no tienen ID', () => {
  assert.deepEqual(
    mergeRecordsById([{ team: 'nube' }], [{ team: 'dispositivo' }]),
    [{ team: 'nube' }, { team: 'dispositivo' }]
  );
});

test('no modifica los arrays de entrada', () => {
  const cloud = [{ id: 'm1', value: 'nube' }];
  const local = [{ id: 'm1', value: 'local' }];
  const beforeCloud = structuredClone(cloud);
  const beforeLocal = structuredClone(local);
  mergeRecordsById(cloud, local);
  assert.deepEqual(cloud, beforeCloud);
  assert.deepEqual(local, beforeLocal);
});
