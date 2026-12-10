const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>a.map(v=>v/Math.hypot(...a));
export function polygonsOverlap(a,b){
 for(const polygon of [a,b])for(let i=0;i<polygon.length;i++){
 const p=polygon[i],q=polygon[(i+1)%polygon.length],axis=[p[1]-q[1],q[0]-p[0]],project=ps=>ps.map(p=>dot(p,axis)),aa=project(a),bb=project(b);
 if(Math.min(Math.max(...aa),Math.max(...bb))-Math.max(Math.min(...aa),Math.min(...bb))<1e-7)return false;
 }return true;
}
const cache=new WeakMap();
export function platonicNet(m){
 if(cache.has(m))return cache.get(m);
 const faces=m.faces,adj=faces.map(()=>[]),edgeMap=new Map();
 faces.forEach((f,i)=>f.indices.forEach((a,k)=>{const b=f.indices[(k+1)%f.indices.length],key=[a,b].sort((a,b)=>a-b).join(',');if(edgeMap.has(key)){const j=edgeMap.get(key);adj[i].push({j,a,b});adj[j].push({j:i,a,b});}else edgeMap.set(key,i);}));
 const normal=f=>unit(cross(sub(f.points[1],f.points[0]),sub(f.points[2],f.points[0]))),root=faces[0],origin=root.points[0],u=unit(sub(root.points[1],origin)),v=cross(normal(root),u),placed=new Map([[0,root.points.map(p=>[dot(sub(p,origin),u),dot(sub(p,origin),v)])]]);
 const candidate=(parent,{j,a,b})=>{
 const source=faces[j],A=m.vertices[a],B=m.vertices[b],u=unit(sub(B,A)),v=cross(normal(source),u),flat=source.points.map(p=>[dot(sub(p,A),u),dot(sub(p,A),v)]),parentPoints=placed.get(parent),parentFace=faces[parent],p=parentPoints[parentFace.indices.indexOf(a)],q=parentPoints[parentFace.indices.indexOf(b)],d=sub(q,p),length=Math.hypot(...d),mean=parentPoints.reduce((s,x)=>s.map((v,i)=>v+x[i]/parentPoints.length),[0,0]),side=d[0]*(mean[1]-p[1])-d[1]*(mean[0]-p[0]),local=flat.reduce((s,p)=>s+p[1],0),sign=-Math.sign(side)*Math.sign(local);
 return flat.map(([x,y])=>[p[0]+(d[0]*x-d[1]*y*sign)/length,p[1]+(d[1]*x+d[0]*y*sign)/length]);
 };
 const hinges=new Map();let visits=0;
 function search(){if(placed.size===faces.length)return true;if(++visits>30000)return false;
 for(const [parent]of placed)for(const edge of adj[parent])if(!placed.has(edge.j)){
 const points=candidate(parent,edge);if([...placed.values()].some(p=>polygonsOverlap(points,p)))continue;
 placed.set(edge.j,points);hinges.set(edge.j,{parent,a:edge.a,b:edge.b});if(search())return true;placed.delete(edge.j);hinges.delete(edge.j);
 }return false;}
 if(!search())throw Error('Não foi possível abrir esta planificação. Ajuste o truncamento.');
 const vertices=[],resultFaces=faces.map((f,i)=>{const points=placed.get(i).map(([x,z])=>[x,0,z]),indices=points.map(p=>{vertices.push(p);return vertices.length-1;});return{...f,points,indices};}),result={vertices,faces:resultFaces,edges:[],hinges:[...hinges]};cache.set(m,result);return result;
}

export function platonicUnfold(m,opening=100){
 const net=platonicNet(m),t=Math.max(0,Math.min(100,opening))/100;if(t===1)return net;
 const root=m.faces[0],origin=root.points[0],u=unit(sub(root.points[1],origin)),n=unit(cross(sub(root.points[1],origin),sub(root.points[2],origin))),v=cross(n,u),base=p=>{const d=sub(p,origin);return[dot(d,u),-dot(d,n),dot(d,v)];},transforms=new Map([[0,base]]),parents=new Map(net.hinges);
 const normal=points=>unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
 const rotate=(p,A,axis,angle)=>{const d=sub(p,A),c=Math.cos(angle),s=Math.sin(angle),k=cross(axis,d);return A.map((a,i)=>a+d[i]*c+k[i]*s+axis[i]*dot(axis,d)*(1-c));};
 function transform(i){if(transforms.has(i))return transforms.get(i);const {parent,a,b}=parents.get(i),parentTransform=transform(parent),A=parentTransform(m.vertices[a]),B=parentTransform(m.vertices[b]),axis=unit(sub(B,A)),childNormal=normal(m.faces[i].points.map(parentTransform)),parentNormal=normal(m.faces[parent].points.map(parentTransform)),angle=Math.atan2(dot(axis,cross(childNormal,parentNormal)),dot(childNormal,parentNormal))*t,fn=p=>rotate(parentTransform(p),A,axis,angle);transforms.set(i,fn);return fn;}
 const vertices=[],faces=m.faces.map((face,i)=>{const points=face.points.map(transform(i)),indices=points.map(p=>{vertices.push(p);return vertices.length-1;});return{...face,points,indices};});return{vertices,faces,edges:[],hinges:net.hinges};
}

export function advancePlatonicOpening(value,direction,elapsed){
 const phase=(direction<0?200-value:value)+Math.max(0,Math.min(elapsed,250))*.02,p=((phase%200)+200)%200;
 return{value:p<=100?p:200-p,direction:p<100?1:-1};
}
