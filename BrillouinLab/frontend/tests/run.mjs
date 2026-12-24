import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Run the same pure TypeScript functions that Angular imports, without a browser.
async function loadModule(file) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 }
  });
  return import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
}
const { summarize, filterMethods, upsertRating } = await loadModule('../src/app/core/metrics.ts');
const methods = [
  { id: 'a', name: 'Gaussian Filtering', tags: ['blur'], category: 'denoising', supportedNoiseTypes: ['gaussian'], supportedDimensions: [2, 3] },
  { id: 'b', name: 'Median Filtering', tags: ['median'], category: 'denoising', supportedNoiseTypes: ['impulse'], supportedDimensions: [2] },
  { id: 'c', name: 'Contrast', tags: [], category: 'enhancement', supportedNoiseTypes: [], supportedDimensions: [2] }
];
const previous = Object.freeze([{ methodId: 'a', rating: 3 }]);
const added = upsertRating(previous, { methodId: 'c', rating: 5 });
const changed = upsertRating(added, { methodId: 'a', rating: 4 });
assert.equal(previous.length, 1);
assert.equal(added[1].rating, 3);
assert.equal(summarize([], []).average, null);
assert.equal(summarize(methods, []).remaining, 3);
assert.equal(summarize(methods, added).average, 4);
assert.equal(summarize(methods, changed).average, 4.5);
assert.equal(summarize(methods, changed).rated, 2);
assert.deepEqual(summarize(methods, added).categories.map(x => x.percent), [50, 100]);
assert.deepEqual(filterMethods(methods, ' BLUR ', 'denoising', 3), [methods[0]]);
assert.deepEqual(filterMethods(methods, 'impulse', '', 2), [methods[1]]);
assert.deepEqual(filterMethods(methods, 'median', '', 3), []);
assert.deepEqual(filterMethods(methods, '', 'enhancement', 0), [methods[2]]);
console.log('PASS — 12 assertions covering filters, immutable updates and dashboard metrics.');

const { parseImages, filterImages, visibleRows, rowHeight } = await loadModule('../src/app/features/images/images.ts');
const csv = readFileSync(new URL('../../dataset/BBBC021_v1_image.csv', import.meta.url), 'utf8');
const images = Object.freeze(parseImages(csv));
assert.equal(images.length, 13200);
assert.equal(new Set(images.map(row => row.file)).size, images.length);
assert.equal(filterImages(images, '  ici-182,780 ', 0, 'source')[0].compound, 'ICI-182,780');
assert.equal(filterImages(images, 'no such compound', 0, 'source').length, 0);
assert.equal(filterImages(images, '', 1, 'source').length, 4560);
const sorted = filterImages(images, '', 0, 'ascending');
assert.ok(sorted.every((row, i) => !i || row.concentration >= sorted[i - 1].concentration));
assert.equal(images[0].id, 1);
for (const first of [0, 6500, images.length - 10]) {
  const { rows, above, below } = visibleRows(images, first);
  assert.ok(rows.length <= 19);
  assert.equal(above + rows.length * rowHeight + below, images.length * rowHeight);
  assert.equal(rows[first - above / rowHeight], images[first]);
}
assert.equal(visibleRows(images, images.length - 10).rows.at(-1), images.at(-1));
console.log('PASS — CSV parsing, replicate filter, numeric sort and viewport bounds.');
