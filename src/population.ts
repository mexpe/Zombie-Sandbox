import type {Geography,Polygon} from './geography';
export interface Population {ids:Uint32Array;positions:Float32Array;states:Uint8Array;count:number;requested:number}
type Area={polygon:Polygon;kind:string;bridge:boolean};
function ringContains(ring:number[][],x:number,z:number){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
function contains(p:Polygon,x:number,z:number){return ringContains(p[0],x,z)&&!p.slice(1).some(h=>ringContains(h,x,z));}
export function createWalkableIndex(data:Geography){
 const cells=new Map<string,Area[]>(),size=10,extent=data.metadata.extent;
 for(const f of data.features)for(const polygon of f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates){const area={polygon,kind:f.properties.kind,bridge:f.properties.bridge};let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;for(const p of polygon[0]){minX=Math.min(minX,p[0]);maxX=Math.max(maxX,p[0]);minZ=Math.min(minZ,p[1]);maxZ=Math.max(maxZ,p[1]);}for(let x=Math.floor(minX/size);x<=Math.floor(maxX/size);x++)for(let z=Math.floor(minZ/size);z<=Math.floor(maxZ/size);z++){const key=`${x},${z}`;const bucket=cells.get(key)??[];bucket.push(area);cells.set(key,bucket);}}
 function elevation(x:number,z:number):number|null{let road=false,bridge=false,water=false;for(const a of cells.get(`${Math.floor(x/size)},${Math.floor(z/size)}`)??[]){if(!contains(a.polygon,x,z))continue;if(a.kind==='building')return null;if(a.kind==='water')water=true;if(a.kind==='road'){road=true;bridge ||= a.bridge;}}return road&&(!water||bridge)?(bridge?.15:.08):null;}
 return {extent,elevation};
}
export function generatePopulation(index:ReturnType<typeof createWalkableIndex>,requested:number,seed:number):Population {
 requested=Math.max(0,Math.min(50000,Math.floor(Number.isFinite(requested)?requested:0)));let state=seed>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const positions=new Float32Array(requested*3),ids=new Uint32Array(requested),states=new Uint8Array(requested);let count=0;
 // Bounded rejection sampling; test rounded Float32 coordinates, which are rendered.
 for(let attempt=0;count<requested&&attempt<requested*500;attempt++){const x=Math.fround((random()-.5)*index.extent),z=Math.fround((random()-.5)*index.extent),y=index.elevation(x,z);if(y===null)continue;ids[count]=count;positions.set([x,y+.035,z],count*3);count++;}
 return {ids,positions,states,count,requested};
}
