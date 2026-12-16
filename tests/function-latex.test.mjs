import {test} from 'node:test';
import assert from 'node:assert/strict';
import {latexExpression} from '../assets/function-latex.js';
import {compileExpression,finiteInput} from '../assets/function-math.js';
test('LaTeX fractions, nested roots, powers and delimiters use the safe parser',()=>{
 for(const [source,x,expected] of [[String.raw`\frac{x^{2}+1}{2}`,3,5],[String.raw`\sqrt{\frac{x}{2}}`,8,2],[String.raw`\sqrt[3]{x}`,8,2],[String.raw`$\left|x\right|+\sin(\pi/2)$`,-2,3]])assert.ok(Math.abs(compileExpression(latexExpression(source))(x)-expected)<1e-10);
 assert.equal(latexExpression('x^2+1'),'x^2+1');
 assert.throws(()=>compileExpression(latexExpression(String.raw`\unknown{x}`)));
});
test('trigonometry, logarithm, modulus and pi shortcuts evaluate correctly',()=>{
 for(const [source,x,y]of [[String.raw`\sin(x)`,0,0],[String.raw`\cos(x)`,0,1],[String.raw`\tan(x)`,0,0],[String.raw`\log(x)`,10,1],[String.raw`\left|x\right|`,-2,2],[String.raw`\pi`,0,Math.PI]])assert.ok(Math.abs(compileExpression(latexExpression(source))(x)-y)<1e-10);
});

test('family coefficients accept numeric fractions and reject variables or undefined values',()=>{
 for(const [source,expected]of [['1/2',.5],[String.raw`\frac{-3}{4}`,-.75],['2,5',2.5]])assert.equal(finiteInput(latexExpression(source)),expected);
 for(const source of ['1/0',String.raw`\frac{x}{2}`,'1/'])assert.throws(()=>finiteInput(latexExpression(source)));
});
