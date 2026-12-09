export const NESTED_TYPES=Object.fromEntries(Object.entries({sphereCube:'Esfera inscrita no cubo',cubeSphere:'Cubo inscrito na esfera',cylinderSphere:'Cilindro inscrito na esfera',coneCylinder:'Cone inscrito no cilindro',sphereCylinder:'Esfera inscrita no cilindro',cylinderCube:'Cilindro inscrito no cubo',cubeCylinder:'Cubo inscrito no cilindro'}).sort((a,b)=>a[1].localeCompare(b[1],'pt-BR')));
export function nestedSolids(s){
 const R=s.a;let inner,outer,relation;
 switch(s.nested){
 case 'cubeSphere':inner={shape:'cubo',a:2*R/Math.sqrt(3)};outer={shape:'esfera',a:R};relation='A diagonal espacial do cubo é o diâmetro da esfera: a√3 = 2R.';break;
 case 'sphereCylinder':inner={shape:'esfera',a:R};outer={shape:'cilindro',a:R,h:2*R};relation='O cilindro tem raio R e altura 2R; a esfera toca as bases e a superfície lateral.';break;
 case 'cylinderCube':inner={shape:'cilindro',a:R,h:2*R};outer={shape:'cubo',a:2*R};relation='O diâmetro e a altura do cilindro coincidem com a aresta do cubo: a = 2R.';break;
 case 'cubeCylinder':inner={shape:'cubo',a:Math.SQRT2*R};outer={shape:'cilindro',a:R,h:Math.SQRT2*R};relation='A diagonal da face do cubo coincide com o diâmetro da base: a√2 = 2R; h = a.';break;
 case 'coneCylinder':inner={shape:'cone',a:R};outer={shape:'cilindro',a:R};relation='Cone e cilindro têm o mesmo raio e a mesma altura.';break;
 case 'cylinderSphere':{const half=R*s.nestedRatio;inner={shape:'cilindro',a:Math.sqrt(R*R-half*half),h:2*half};outer={shape:'esfera',a:R};relation='O raio r e a meia altura do cilindro satisfazem r² + (h/2)² = R².';break;}
 default:inner={shape:'esfera',a:R};outer={shape:'cubo',a:2*R};relation='A aresta do cubo é o diâmetro da esfera: a = 2R.';
 }
 const clean={...s,spherePart:'whole',frustum:false,points:[],segments:[],planes:[],angles:[],labels:{}};
 return{inner:{...clean,...inner},outer:{...clean,...outer},name:NESTED_TYPES[s.nested]||NESTED_TYPES.sphereCube,relation};
}
