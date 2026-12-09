(function (root) {
  'use strict';
  function mergeRecordsById(cloudRows, localRows, deletedIds = []) {
    const records = new Map();
    const deleted = new Set(deletedIds.map(String));
    cloudRows
      .filter(item => !item || item.id == null || !deleted.has(String(item.id)))
      .forEach(item => records.set(item && item.id != null ? 'id:' + item.id : 'cloud:' + JSON.stringify(item), item));
    localRows
      .filter(item => !item || item.id == null || !deleted.has(String(item.id)))
      .forEach(item => records.set(item && item.id != null ? 'id:' + item.id : 'local:' + JSON.stringify(item), item));
    return [...records.values()];
  }
  const api = Object.freeze({ mergeRecordsById });
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MatchdayDataMerge = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
