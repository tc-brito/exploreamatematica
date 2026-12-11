import {test} from 'node:test';
import assert from 'node:assert/strict';
import {latexExpression} from '../assets/function-latex.js';
import {compileExpression} from '../assets/function-math.js';
test('LaTeX fractions, nested roots, powers and delimiters use the safe parser',()=>{
 for(const [source,x,expected] of [[String.raw`\frac{x^{2}+1}{2}`,3,5],[String.raw`\sqrt{\frac{x}{2}}`,8,2],[String.raw`\sqrt[3]{x}`,8,2],[String.raw`$\left|x\right|+\sin(\pi/2)$`,-2,3]])assert.ok(Math.abs(compileExpression(latexExpression(source))(x)-expected)<1e-10);
 assert.equal(latexExpression('x^2+1'),'x^2+1');
 assert.throws(()=>compileExpression(latexExpression(String.raw`\unknown{x}`)));
});
