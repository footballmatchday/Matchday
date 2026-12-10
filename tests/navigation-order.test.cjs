const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('mobile swipe navigation derives its order from primary navigation buttons', () => {
  assert.match(
    html,
    /const menuPages=Array\.from\(document\.querySelectorAll\('#nav button\[data-page\]:not\(\[data-premium-feature\]\)'\)\)\.map\(button=>button\.dataset\.page\)/
  );
  assert.match(html, /document\.querySelector\('#nav button\.active'\)/);
  assert.doesNotMatch(html, /const menuPages=\['home','calendar','collection','explore','premium'\]/);
});
