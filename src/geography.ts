export type Polygon = number[][][];
export type Feature = {type:'Feature'; properties:{height:number}; geometry:{type:'Polygon';coordinates:Polygon}|{type:'MultiPolygon';coordinates:Polygon[]}};
export interface Geography {type:'FeatureCollection';features:Feature[]}
// Original procedural data. Deterministic integer generator, seed 1477.
export async function loadGeography():Promise<Geography> {
 let seed=1477; const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
 const features:Feature[]=[];
 for(let x=-8;x<8;x++)for(let y=-8;y<8;y++)for(let a=0;a<3;a++)for(let b=0;b<3;b++){
 const px=x*44+a*12+Math.sin(y*.7)*12, py=y*44+b*12+Math.sin(x*.6)*10;
 const w=8+random()*2,h=8+random()*2,cut=2+random()*3;
 const ring=[[px,py],[px+w,py],[px+w,py+h-cut],[px+w-cut,py+h-cut],[px+w-cut,py+h],[px,py+h],[px,py]];
 features.push({type:'Feature',properties:{height:3+random()*13},geometry:{type:'Polygon',coordinates:[ring]}});
 } return {type:'FeatureCollection',features};
}
