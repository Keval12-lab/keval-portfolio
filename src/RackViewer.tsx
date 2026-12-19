import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
async function loadMesh(signal:AbortSignal){
 const response=await fetch('/motion/rack-model.bin.gz',{signal});if(!response.ok)throw Error('Model download failed');
 let bytes=await response.arrayBuffer();const magic=new Uint8Array(bytes,0,2);
 if(magic[0]===31&&magic[1]===139)bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const data=new Float32Array(bytes);if(!data.length||data.length%27)throw Error('Invalid mesh');return data
}
function softwareView(el:HTMLDivElement,data:Float32Array){
 const canvas=document.createElement('canvas');canvas.tabIndex=0;canvas.setAttribute('aria-label','Software 3D rack. Drag or use arrow keys.');el.appendChild(canvas);const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();throw Error('Canvas unavailable')}
 let yaw=.4,pitch=.12,raf=0,drag:{id:number,x:number,y:number}|null=null,dead=false;
 function draw(){raf=0;if(dead||!ctx)return;const cw=el.clientWidth,ch=el.clientHeight;if(!cw||!ch)return;const dpr=Math.min(1,560/Math.max(cw,ch));const w=Math.round(cw*dpr),h=Math.round(ch*dpr);canvas.width=w;canvas.height=h;canvas.style.width='100%';canvas.style.height='100%';const scale=h/6.7,cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);const depth=new Float32Array(w*h);depth.fill(-Infinity);const img=ctx.createImageData(w,h),pixels=img.data;
 const transform=(x:number,y:number,z:number)=>{const qx=cy*x+sy*z,qz=-sy*x+cy*z;return [qx,cx*y-sx*qz,sx*y+cx*qz]};
 const byte=(v:number)=>Math.min(255,Math.max(0,Math.round(v*255)));
 for(let i=0;i<data.length;i+=27){const a=transform(data[i],data[i+1],data[i+2]),b=transform(data[i+9],data[i+10],data[i+11]),c=transform(data[i+18],data[i+19],data[i+20]);if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<=0)continue;
 const ax=w/2+a[0]*scale,ay=h/2-a[1]*scale,bx=w/2+b[0]*scale,by=h/2-b[1]*scale,xx=w/2+c[0]*scale,yy=h/2-c[1]*scale,den=(by-yy)*(ax-xx)+(xx-bx)*(ay-yy);if(Math.abs(den)<1e-6)continue;
 const x0=Math.max(0,Math.floor(Math.min(ax,bx,xx))),x1=Math.min(w-1,Math.ceil(Math.max(ax,bx,xx))),y0=Math.max(0,Math.floor(Math.min(ay,by,yy))),y1=Math.min(h-1,Math.ceil(Math.max(ay,by,yy)));
 const n=transform(data[i+3],data[i+4],data[i+5]),light=.52+.75*Math.max(0,-.38*n[0]+.51*n[1]+.78*n[2])+.22*Math.max(0,.35*n[0]-.3*n[1]+.88*n[2]),blue=Math.max(0,.83*n[0]+.29*n[1]-.42*n[2]),rim=Math.pow(1-Math.max(0,n[2]),3);
 const r=byte(data[i+6]*(light+.12*blue)+.022*rim),g=byte(data[i+7]*(light+.28*blue)+.065*rim),bl=byte(data[i+8]*(light+.78*blue)+.16*rim);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((by-yy)*(x+.5-xx)+(xx-bx)*(y+.5-yy))/den,v=((yy-ay)*(x+.5-xx)+(ax-xx)*(y+.5-yy))/den,q=1-u-v;if(u<0||v<0||q<0)continue;const z=u*a[2]+v*b[2]+q*c[2],p=y*w+x;if(z<=depth[p])continue;depth[p]=z;const j=p*4;pixels[j]=r;pixels[j+1]=g;pixels[j+2]=bl;pixels[j+3]=255}}
 ctx.putImageData(img,0,0)}
 const request=()=>{if(!raf)raf=requestAnimationFrame(draw)};const resize=new ResizeObserver(request);resize.observe(el);
 canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;yaw+=(e.clientX-drag.x)*.009;pitch=Math.max(-.75,Math.min(.75,pitch+(e.clientY-drag.y)*.008));drag.x=e.clientX;drag.y=e.clientY;request()});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null});
 canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home'){yaw=.4;pitch=.12}else if(e.key==='ArrowLeft')yaw-=.15;else if(e.key==='ArrowRight')yaw+=.15;else pitch=Math.max(-.75,Math.min(.75,pitch+(e.key==='ArrowDown'?.15:-.15)));request()});
 request();return()=>{dead=true;cancelAnimationFrame(raf);resize.disconnect();canvas.remove()}
}
export default function RackViewer({onFail}:{onFail:()=>void}){
 const host=useRef<HTMLDivElement>(null);const [state,setState]=useState('Loading original Blender model…');const [mode,setMode]=useState('');const fail=useRef(onFail);fail.current=onFail;
 useEffect(()=>{const el=host.current;if(!el)return;let dead=false,renderer:THREE.WebGLRenderer|undefined,controls:OrbitControls|undefined,geometry:THREE.BufferGeometry|undefined,material:THREE.MeshStandardMaterial|undefined,ro:ResizeObserver|undefined,softwareCleanup:(()=>void)|undefined,raf=0;const abort=new AbortController();
 const disposeGpu=()=>{cancelAnimationFrame(raf);ro?.disconnect();controls?.dispose();geometry?.dispose();material?.dispose();renderer?.dispose();renderer?.domElement.remove()};
 (async()=>{const data=await loadMesh(abort.signal);if(dead)return;
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.25));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;el.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','Interactive Three.js rack. Drag or use arrow keys.');renderer.domElement.tabIndex=0;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(37,1,.1,100);camera.position.set(6,3.4,13);controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.enablePan=false;controls.minDistance=9;controls.maxDistance=18;controls.target.set(0,0,0);controls.maxPolarAngle=Math.PI*.77;controls.minPolarAngle=.28;controls.update();
 scene.add(new THREE.HemisphereLight(0xd6e7ff,0x111b2a,2.2));const key=new THREE.DirectionalLight(0xf4faff,3);key.position.set(-4,6,5);scene.add(key);const edge=new THREE.DirectionalLight(0x448aff,3);edge.position.set(4,1,-3);scene.add(edge);
 const count=data.length/9,p=new Float32Array(count*3),n=new Float32Array(count*3),c=new Float32Array(count*3);for(let i=0;i<count;i++)for(let j=0;j<3;j++){p[i*3+j]=data[i*9+j];n[i*3+j]=data[i*9+3+j];c[i*3+j]=Math.pow(Math.max(0,data[i*9+6+j]),2.2)}
 geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(p,3));geometry.setAttribute('normal',new THREE.BufferAttribute(n,3));geometry.setAttribute('color',new THREE.BufferAttribute(c,3));material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.18,side:THREE.DoubleSide});scene.add(new THREE.Mesh(geometry,material));
 const render=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(!dead)renderer?.render(scene,camera)})};
 const resize=()=>{if(!renderer||!el.clientWidth||!el.clientHeight)return;renderer.setSize(el.clientWidth,el.clientHeight);camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();render()};ro=new ResizeObserver(resize);ro.observe(el);resize();controls.addEventListener('change',render);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();disposeGpu();try{softwareCleanup=softwareView(el,data);setMode('SOFTWARE 3D · DRAG TO ROTATE')}catch{fail.current()}},{once:true});
 renderer.domElement.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home'){camera.position.set(6,3.4,13);controls?.update();render();return}const a=Math.atan2(camera.position.x,camera.position.z)+(e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0),r=Math.hypot(camera.position.x,camera.position.z);camera.position.set(Math.sin(a)*r,THREE.MathUtils.clamp(camera.position.y+(e.key==='ArrowUp'?.5:e.key==='ArrowDown'?-.5:0),-5,7),Math.cos(a)*r);controls?.update();render()});
 setMode('THREE.JS · DRAG TO ROTATE');setState('');render();
 }catch{disposeGpu();softwareCleanup=softwareView(el,data);setMode('SOFTWARE 3D · DRAG TO ROTATE');setState('')}
 })().catch(()=>{if(!dead)fail.current()});
 return()=>{dead=true;abort.abort();disposeGpu();softwareCleanup?.()};
 },[]);
 return <div ref={host} className="live-canvas">{state&&<div className="viewer-status" role="status">{state}</div>}{mode&&<span className="model-mode">{mode}</span>}</div>
}
