const assert = require('assert');
const { execFileSync } = require('child_process');

// A synchronous regexp can block the test runner's own timeout.
if (process.argv[2] !== '--child') {
  execFileSync(process.execPath, [__filename, '--child'], { timeout: 5000, stdio: 'inherit' });
} else {
  const xml = require('../..');
  const valid = '<r><!----><!--one-two\r\nthree--><x/></r>';
  assert.strictEqual(xml.uglify(valid), '<r><x/></r>');
  assert.strictEqual(xml.uglify(valid, true), valid.replace('\r\n', '\n'));
  assert.strictEqual(xml.beautify(valid), '<r>\n  <!---->\n  <!--one-two\nthree-->\n  <x/>\n</r>');

  for (const newline of ['\n', '\r', '\r\n']) {
    const incomplete = '<!--' + newline.repeat(128) + '><a/>';
    assert.strictEqual(xml.beautify(incomplete), '<!--\n>\n  <a/>');
    assert.strictEqual(xml.uglify(incomplete), '<!--\n><a/>');
    assert.strictEqual(xml.uglify(incomplete, true), '<!--\n><a/>');
    assert.throws(() => xml.parse(incomplete), /unclosed comment/i);
  }
}
