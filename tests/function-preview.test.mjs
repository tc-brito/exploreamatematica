import {test} from 'node:test';
import assert from 'node:assert/strict';
import {expressionPreview} from '../assets/function-preview.js';
test('preview formats fractions, roots, powers and grouping from the validated AST',()=>{
 assert.match(expressionPreview(String.raw`\frac{x^{2}}{\sqrt{x}}`),/<mfrac><msup>.*<msqrt>/);
 assert.match(expressionPreview('(x+1)*x'),/<mo>\(<\/mo>/);
 assert.match(expressionPreview('a*x+b'),/<mi>a<\/mi>/);
 assert.throws(()=>expressionPreview('<script>'));
 assert.throws(()=>expressionPreview('x+'));
});
