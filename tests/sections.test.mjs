import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const base = new URL('../', import.meta.url);
const upstream = fs.readFileSync(new URL('upstream/lib/client.js', base), 'utf8');
const built = fs.readFileSync(new URL('client.js', base), 'utf8');
function nativeFunction(code, name) {
 const start = code.indexOf('function ' + name + '(');
 assert.ok(start >= 0);
 const end = code.indexOf('function ', start + 10);
 return code.slice(start, end).replace(/\/\/[^\n]*(?:\n|$)/g, '').trim();
}
test('native session row renderer and actions remain byte-identical', () => {
 for (const name of ['SessionNodeItem', 'SessionTree', 'SearchResults', 'installWorkspaceShortcuts', 'registerSessionMenus']) {
  assert.equal(nativeFunction(built, name), nativeFunction(upstream, name), name);
 }
});
test('client parses, has independent identity and only one module registration', () => {
 new vm.Script(built);
 assert.equal((built.match(/window\.__ModuleLoader__\.load\(/g) || []).length, 1);
 assert.ok(built.includes('id:`@local/dsh-sidebar-sections`'));
});
test('native recency comparator keeps timestamp descending and id tie-break', () => {
 const code = nativeFunction(upstream, 'orderByRecency');
 const order = vm.runInNewContext(code + ';orderByRecency');
 assert.deepEqual([...order(['a','b','c','missing'], {a:{updatedAt:1}, b:{updatedAt:3}, c:{updatedAt:3}})], ['b','c','a']);
});
test('bundle disables only shipped workspace and inserts replacement', () => {
 const patch = fs.readFileSync(new URL('cordis.patch.yml',base),'utf8');
 assert.ok(patch.includes('id: ui-workspace'));
 assert.ok(patch.includes('disabled: true'));
 assert.ok(patch.includes("name: '@local/dsh-sidebar-sections'"));
});
