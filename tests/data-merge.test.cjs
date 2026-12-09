const test = require('node:test');
const assert = require('node:assert/strict');
const { mergeRecordsById } = require('../data-merge.js');

test('local record wins when cloud and local contain the same id', () => {
  const merged = mergeRecordsById(
    [{ id: 'match-1', score: '1-0', source: 'cloud' }],
    [{ id: 'match-1', score: '2-0', source: 'local' }]
  );

  assert.deepEqual(merged, [
    { id: 'match-1', score: '2-0', source: 'local' }
  ]);
});

test('deleted ids are excluded from both cloud and local records', () => {
  const merged = mergeRecordsById(
    [
      { id: 'keep-cloud', value: 1 },
      { id: 'deleted-cloud', value: 2 }
    ],
    [
      { id: 'keep-local', value: 3 },
      { id: 'deleted-local', value: 4 }
    ],
    ['deleted-cloud', 'deleted-local']
  );

  assert.deepEqual(merged, [
    { id: 'keep-cloud', value: 1 },
    { id: 'keep-local', value: 3 }
  ]);
});

test('records without ids from both sources are preserved', () => {
  const merged = mergeRecordsById(
    [{ label: 'cloud-only' }],
    [{ label: 'local-only' }]
  );

  assert.deepEqual(merged, [
    { label: 'cloud-only' },
    { label: 'local-only' }
  ]);
});
