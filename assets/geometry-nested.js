export const NESTED_HOSTS={cylinderPrism:'prism',conePrism:'prism',pyramidPrism:'prism',spherePrism:'prism',conePyramid:'pyramid',spherePyramid:'pyramid'};
export const NESTED_TYPES=Object.fromEntries(Object.entries({sphereCube:'Esfera inscrita no cubo',cubeSphere:'Cubo inscrito na esfera',cylinderSphere:'Cilindro inscrito na esfera',coneCylinder:'Cone inscrito no cilindro',sphereCylinder:'Esfera inscrita no cilindro',cylinderCube:'Cilindro inscrito no cubo',cubeCylinder:'Cubo inscrito no cilindro',cylinderPrism:'Cilindro inscrito no prisma regular',conePrism:'Cone inscrito no prisma regular',pyramidPrism:'Pirâmide inscrita no prisma regular',spherePrism:'Esfera inscrita no prisma regular',conePyramid:'Cone inscrito na pirâmide regular',spherePyramid:'Esfera inscrita na pirâmide regular',sphereCone:'Esfera inscrita no cone',cylinderCone:'Cilindro inscrito no cone'}).sort((a,b)=>a[1].localeCompare(b[1],'pt-BR')));
// The insphere of a pyramid sits above the base, rather than at its midpoint.
export const positionNestedFaces=(faces,s)=>faces.map(f=>({...f,points:f.points.map(([x,y,z])=>[x,y+(s.centerY||0),z])}));
export function nestedSolids(s){
 const R=s.a,n=s.n||4,ap=R/(2*Math.tan(Math.PI/n));let inner,outer,relation;
 switch(s.nested){
 case 'sphereCone':{const g=Math.hypot(R,s.h),r=R*s.h/(R+g);inner={shape:'esfera',a:r,centerY:-s.h/2+r};outer={shape:'cone'};relation='A esfera toca a base e a superfície lateral do cone: r = R·h / (R + g), com g a geratriz do cone.';break;}
 case 'cylinderCone':{const t=s.nestedRatio,H=s.h*t;inner={shape:'cilindro',a:R*(1-t),h:H,centerY:-s.h/2+H/2};outer={shape:'cone'};relation='A base inferior do cilindro está na base do cone. Por semelhança, r/R + h/H = 1; a circunferência superior toca a superfície lateral.';break;}
 case 'cubeSphere':inner={shape:'cubo',a:2*R/Math.sqrt(3)};outer={shape:'esfera',a:R};relation='A diagonal espacial do cubo é o diâmetro da esfera: a√3 = 2R.';break;
 case 'sphereCylinder':inner={shape:'esfera',a:R};outer={shape:'cilindro',a:R,h:2*R};relation='O cilindro tem raio R e altura 2R; a esfera toca as bases e a superfície lateral.';break;
 case 'cylinderCube':inner={shape:'cilindro',a:R,h:2*R};outer={shape:'cubo',a:2*R};relation='O diâmetro e a altura do cilindro coincidem com a aresta do cubo: a = 2R.';break;
 case 'cubeCylinder':inner={shape:'cubo',a:Math.SQRT2*R};outer={shape:'cilindro',a:R,h:Math.SQRT2*R};relation='A diagonal da face do cubo coincide com o diâmetro da base: a√2 = 2R; h = a.';break;
 case 'coneCylinder':inner={shape:'cone',a:R};outer={shape:'cilindro',a:R};relation='Cone e cilindro têm o mesmo raio e a mesma altura.';break;
 case 'cylinderPrism':inner={shape:'cilindro',a:ap};outer={shape:'regularPrism',n};relation='O raio do cilindro é o apótema da base regular: r = a / [2 tan(π/n)]. As alturas coincidem.';break;
 case 'conePrism':inner={shape:'cone',a:ap};outer={shape:'regularPrism',n};relation='A base do cone é o círculo inscrito na base do prisma; o vértice está no centro da base superior.';break;
 case 'pyramidPrism':inner={shape:'regularPyramid',n};outer={shape:'regularPrism',n};relation='Prisma e pirâmide compartilham a base e a altura. O volume da pirâmide é um terço do volume do prisma.';break;
 case 'spherePrism':inner={shape:'esfera',a:ap};outer={shape:'regularPrism',n,h:2*ap};relation='A esfera toca as duas bases e todas as faces laterais: R = ap e h = 2R.';break;
 case 'conePyramid':inner={shape:'cone',a:ap};outer={shape:'regularPyramid',n};relation='Cone e pirâmide compartilham o vértice e a altura; a base circular está inscrita na base regular.';break;
 case 'spherePyramid':{const g=Math.hypot(s.h,ap),r=ap*s.h/(ap+g);inner={shape:'esfera',a:r,centerY:-s.h/2+r};outer={shape:'regularPyramid',n};relation='A esfera toca a base e todas as faces laterais. Seu raio é R = ap·h / (ap + g), com g o apótema lateral.';break;}
 case 'cylinderSphere':{const half=R*s.nestedRatio;inner={shape:'cilindro',a:Math.sqrt(R*R-half*half),h:2*half};outer={shape:'esfera',a:R};relation='O raio r e a meia altura do cilindro satisfazem r² + (h/2)² = R².';break;}
 default:inner={shape:'esfera',a:R};outer={shape:'cubo',a:2*R};relation='A aresta do cubo é o diâmetro da esfera: a = 2R.';
 }
 const clean={...s,centerY:0,spherePart:'whole',frustum:false,points:[],segments:[],planes:[],angles:[],labels:{}};
 return{inner:{...clean,...inner},outer:{...clean,...outer},name:NESTED_TYPES[s.nested]||NESTED_TYPES.sphereCube,relation};
}
