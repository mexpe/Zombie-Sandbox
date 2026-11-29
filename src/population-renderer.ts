import * as T from 'three';
import type {Population} from './population';
export function createPopulationRenderer(){
 const geometry=new T.BufferGeometry();
 const material=new T.PointsMaterial({color:'#A5E4BC',size:2,sizeAttenuation:false,depthTest:true,depthWrite:true});
 material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif (distance(gl_PointCoord, vec2(0.5)) > 0.5) discard;');};
 const points=new T.Points(geometry,material);
 return {points,material,update(data:Population){geometry.setAttribute('position',new T.BufferAttribute(data.positions,3));geometry.setDrawRange(0,data.count);geometry.computeBoundingSphere();}};
}
