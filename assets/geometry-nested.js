export const NESTED_SOLIDS={prism:'Prisma',cylinder:'Cilindro',pyramid:'Pirâmide',cone:'Cone',sphere:'Esfera'};
export const NESTED_PAIRS=Object.fromEntries(Object.keys(NESTED_SOLIDS).flatMap(inner=>Object.keys(NESTED_SOLIDS).filter(outer=>outer!==inner).map(outer=>[inner+outer[0].toUpperCase()+outer.slice(1),{inner,outer}])));
export const NESTED_HOSTS={cylinderPrism:'prism',conePrism:'prism',pyramidPrism:'prism',spherePrism:'prism',conePyramid:'pyramid',spherePyramid:'pyramid',cylinderPyramid:'pyramid',prismPyramid:'pyramid'};
export const NESTED_TYPES=Object.fromEntries(Object.entries({prismCylinder:'Prisma inscrito no cilindro',prismPyramid:'Prisma inscrito na pirâmide',prismCone:'Prisma inscrito no cone',prismSphere:'Prisma inscrito na esfera',cylinderPyramid:'Cilindro inscrito na pirâmide',pyramidCylinder:'Pirâmide inscrita no cilindro',pyramidCone:'Pirâmide inscrita no cone',pyramidSphere:'Pirâmide inscrita na esfera',coneSphere:'Cone inscrito na esfera',sphereCube:'Esfera inscrita no cubo',cubeSphere:'Cubo inscrito na esfera',cylinderSphere:'Cilindro inscrito na esfera',coneCylinder:'Cone inscrito no cilindro',sphereCylinder:'Esfera inscrita no cilindro',cylinderCube:'Cilindro inscrito no cubo',cubeCylinder:'Cubo inscrito no cilindro',cylinderPrism:'Cilindro inscrito no prisma regular',conePrism:'Cone inscrito no prisma regular',pyramidPrism:'Pirâmide inscrita no prisma regular',spherePrism:'Esfera inscrita no prisma regular',conePyramid:'Cone inscrito na pirâmide regular',spherePyramid:'Esfera inscrita na pirâmide regular',sphereCone:'Esfera inscrita no cone',cylinderCone:'Cilindro inscrito no cone'}).sort((a,b)=>a[1].localeCompare(b[1],'pt-BR')));
// The insphere of a pyramid sits above the base, rather than at its midpoint.
export const positionNestedFaces=(faces,s)=>faces.map(f=>({...f,points:f.points.map(([x,y,z])=>[x,y+(s.centerY||0),z])}));
export function nestedSolids(s){
 const R=s.a,n=s.n||4,ap=R/(2*Math.tan(Math.PI/n));let inner,outer,relation;
 switch(s.nested){
 case 'prismCylinder':case 'pyramidCylinder':{inner={shape:s.nested==='prismCylinder'?'regularPrism':'regularPyramid',n,a:2*R*Math.sin(Math.PI/n)};outer={shape:'cilindro'};relation='Os vértices da base regular tocam a circunferência do cilindro; as alturas coincidem.';break;}
 case 'prismCone':{const H=s.h*s.nestedRatio,r=R*(1-s.nestedRatio);inner={shape:'regularPrism',n,a:2*r*Math.sin(Math.PI/n),h:H,centerY:-s.h/2+H/2};outer={shape:'cone'};relation='Os vértices superiores do prisma tocam o cone. A base inferior está no plano da base do cone.';break;}
 case 'prismPyramid':case 'cylinderPyramid':{const t=s.nestedRatio,H=s.h*t;inner={shape:s.nested==='prismPyramid'?'regularPrism':'cilindro',n,a:(s.nested==='prismPyramid'?R:ap)*(1-t),h:H,centerY:-s.h/2+H/2};outer={shape:'regularPyramid',n};relation='O sólido apoia-se na base da pirâmide e toca suas faces na seção superior, por semelhança.';break;}
 case 'pyramidCone':inner={shape:'regularPyramid',n,a:2*R*Math.sin(Math.PI/n)};outer={shape:'cone'};relation='A pirâmide compartilha o vértice e a altura do cone, com os vértices da base na circunferência.';break;
 case 'prismSphere':{const half=R*s.nestedRatio,r=Math.sqrt(R*R-half*half);inner={shape:'regularPrism',n,a:2*r*Math.sin(Math.PI/n),h:2*half};outer={shape:'esfera'};relation='Todos os vértices do prisma pertencem à esfera: R² = ρ² + (h/2)².';break;}
 case 'pyramidSphere':case 'coneSphere':{const y=-R*s.nestedRatio,r=Math.sqrt(R*R-y*y),H=R-y;inner={shape:s.nested==='pyramidSphere'?'regularPyramid':'cone',n,a:s.nested==='pyramidSphere'?2*r*Math.sin(Math.PI/n):r,h:H,centerY:(R+y)/2};outer={shape:'esfera'};relation='O vértice superior e a borda da base pertencem à esfera; a altura e o raio obedecem à seção circular.';break;}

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
