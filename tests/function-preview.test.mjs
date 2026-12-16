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

test('composition preview substitutes the inner function with correct grouping and order', async()=>{
 const {compositionPreview}=await import('../assets/function-preview.js');
 const fg=compositionPreview('2.2*x','x+1');
 assert.match(fg,/<mn>2.2<\/mn>/);assert.match(fg,/<mo>\(<\/mo><mrow><mi>x<\/mi><mo>\+<\/mo><mn>1<\/mn>/);
 const gf=compositionPreview('x^2','x+1','gf');assert.match(gf,/<msup><mi>x<\/mi><mn>2<\/mn><\/msup><mo>\+<\/mo><mn>1<\/mn>/);
 assert.match(compositionPreview('a*x','x+1','fg',{a:.5}),/<mn>0.5<\/mn>/);
});
