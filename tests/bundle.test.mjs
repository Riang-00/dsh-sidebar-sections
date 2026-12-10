import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const root = new URL('../', import.meta.url);
const read = p => fs.readFileSync(new URL(p, root), 'utf8');
test('supported native baseline is immutable', () => {
 assert.equal(crypto.createHash('sha256').update(read('upstream/lib/client.js')).digest('hex'), '9695de66609c6fbe0857da1d1b4b7456a543b962bf1c19ab210ec5ef688cf9c7');
});
test('fold state lives above search/rail branch and search reveal has one destination', () => {
 const built=read('client.js');
 assert.ok(built.includes('const [sectionFolded,setSectionFolded]=react.useState({});const home=useHostInfo'));
 const sections=read('src/sections.js');
 assert.ok(sections.includes('revealSessionId: undefined'));
 assert.ok(sections.includes('onReveal: !folded[key]'));
});
test('local bundle ships all runtime and display resources without lifecycle scripts', () => {
 const pkg=JSON.parse(read('package.json'));
 assert.equal(pkg.engines.dsh, '0.2.2-rc.5');
 assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
 for (const path of ['index.js','client.js','cordis.patch.yml','icon.svg','locale/en.json','locale/zh.json','LICENSE','upstream/LICENSE']) assert.ok(fs.existsSync(new URL(path, root)), path);
 for (const key of ['preinstall','install','postinstall','prepare']) assert.equal(pkg.scripts[key], undefined);
});
