(async()=>{ const which='@which@'; const THREE=await import('three'); const scene=__ASTRA_QA.scene; const old=scene.getObjectByName('Concept_Study'); if(old){scene.remove(old);old.traverse(o=>o.geometry?.dispose?.());}
const B={m:[],g:[],s:[],p:[],w:[]}; // marble, gold, sapphire glass, pale stone, water
const T=(x,y,z,ry=0,sx=1,sy=1,sz=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(sx,sy,sz));
const put=(k,g,M)=>{const q=g.index?g.toNonIndexed():g.clone();q.applyMatrix4(M);q.computeVertexNormals&&!q.attributes.normal&&q.computeVertexNormals();B[k].push(q);};
const box=(k,w,h,d,x,y,z,ry=0,P=null)=>put(k,new THREE.BoxGeometry(w,h,d),P?P.clone().multiply(T(x,y+h/2,z,ry)):T(x,y+h/2,z,ry));
const cyl=(k,r1,r0,h,x,y,z,seg=24,P=null,open=false)=>put(k,new THREE.CylinderGeometry(r1,r0,h,seg,1,open),(P||new THREE.Matrix4()).clone().multiply(T(x,y+h/2,z)));
const dome=(k,r,h,x,y,z,seg=40,P=null)=>put(k,new THREE.SphereGeometry(r,seg,16,0,Math.PI*2,0,Math.PI/2),(P||new THREE.Matrix4()).clone().multiply(T(x,y,z,0,1,h/r,1)));
const torus=(k,r,t,x,y,z,seg=72)=>put(k,new THREE.TorusGeometry(r,t,8,seg).rotateX(Math.PI/2),T(x,y,z));
const lathe=(k,pts,seg,x,y,z,P=null)=>put(k,new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg),(P||new THREE.Matrix4()).clone().multiply(T(x,y,z)));
const column=(h,r,x,y,z,P=null)=>{cyl('m',r*1.5,r*1.5,.35,x,y,z,12,P);cyl('g',r*1.25,r*1.35,.22,x,y+.35,z,12,P);cyl('m',r*.86,r,h-1.35,x,y+.57,z,16,P);cyl('g',r*1.35,r*.9,.5,x,y+h-.78,z,12,P);box('m',r*3,.28,r*3,x,y+h-.28,z,0,P);};
const spire=(x,y,z,r,h,P=null)=>{cyl('g',.02,r,h,x,y,z,10,P);dome('g',r*1.35,r*1.2,x,y-.1,z,12,P);};
// wall bay with an arched opening; local x along the wall, outer face at +z
const bay=(P,w,h,ow,spring,d,glass=true,sill=0,trim=true)=>{const s=new THREE.Shape([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(p=>new THREE.Vector2(...p)));const o=new THREE.Path();o.moveTo(-ow/2,sill||.01);o.lineTo(ow/2,sill||.01);o.lineTo(ow/2,spring);o.absarc(0,spring,ow/2,0,Math.PI,false);o.lineTo(-ow/2,sill||.01);s.holes.push(o);
 put('m',new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:14}),P.clone().multiply(T(0,0,-d)));
 if(trim){const a=new THREE.TorusGeometry(ow/2+.12,.11,6,20,Math.PI);put('g',a,P.clone().multiply(T(0,spring,.04)));for(const e of[-1,1]){box('g',.2,spring-sill,.14,e*(ow/2+.12),sill,.03,0,P);}}
 if(glass){const f=new THREE.Shape();f.moveTo(-ow/2,sill);f.lineTo(ow/2,sill);f.lineTo(ow/2,spring);f.absarc(0,spring,ow/2,0,Math.PI,false);put('s',new THREE.ShapeGeometry(f,14),P.clone().multiply(T(0,0,-d*.6)));
  box('g',.1,spring+ow/2-sill,.12,0,sill,-d*.55,0,P);for(let y=sill+1.4;y<spring;y+=1.6)box('g',ow,.08,.1,0,y,-d*.55,0,P);}};
const ring=(n,r,f,off=0)=>{for(let i=0;i<n;i++){const a=(i+off)/n*Math.PI*2;f(new THREE.Matrix4().makeRotationY(a).multiply(T(0,0,r)),a,i);}};
const steps=(r,n,h)=>{for(let i=0;i<n;i++)cyl('p',r-i*.7,r-i*.7,h/n,0,i*h/n,0,72);};
let info='';
if(which==='A'){ // ---------------- The Watch of Prayer: a round tiered tower
 steps(30,5,1.5); torus('g',26.6,.12,0,1.55,0);
 const tiers=[[17,13.5,24,1.5],[13.4,12,20,16.8],[10.2,10.5,16,30.6],[7.4,9,12,42.8]];
 ring(28,22.5,(P)=>column(9,.62,0,1.5,0,P)); cyl('m',23.7,23.7,1.0,0,10.5,0,72);torus('g',23.8,.22,0,10.6,0);torus('g',23.8,.22,0,11.5,0);cyl('p',23.2,23.2,.25,0,11.5,0,72);
 ring(56,23.1,(P)=>{cyl('m',.14,.18,1.0,0,11.75,0,8,P)});torus('g',23.1,.16,0,12.85,0);
 tiers.forEach(([r,h,n,y],k)=>{const w=2*r*Math.tan(Math.PI/n)+.02,ow=w*.56;cyl('p',r-1.3,r-1.3,h,0,y,0,48);
  ring(n,r,(P,a,i)=>{const door=k===0&&i===0;bay(P.clone().multiply(T(0,y,0)),w,h,door?ow*1.15:ow,h*.62,.9,!door,door?0:1.5);
   const e=new THREE.Matrix4().makeRotationY(a+Math.PI/n).multiply(T(0,0,r/Math.cos(Math.PI/n)+.05));box('m',.7,h,.5,0,y,0,0,e);box('g',.95,.4,.7,0,y+h-1.6,0,0,e);spire(0,y+h+.9,0,.28,2.2,e);});
  cyl('m',r+.75,r+.35,.8,0,y+h,0,60);torus('g',r+.8,.2,0,y+h+.75,0);torus('g',r+.3,.14,0,y+.15,0);torus('s',r+.42,.2,0,y+h-.45,0);
  if(k<3){const g=r-.1;cyl('p',r+.5,r+.5,.2,0,y+h+.75,0,60);}});
 // open watch gallery and crown
 cyl('p',8.2,7.6,.6,0,52.6,0,48);ring(12,6.6,(P)=>column(6.2,.36,0,53.2,0,P));cyl('m',7.5,7.5,.8,0,59.4,0,48);torus('g',7.55,.2,0,59.5,0);torus('g',7.55,.2,0,60.2,0);
 dome('s',6.7,7.6,0,60.2,0);for(let i=0;i<12;i++){const c=new THREE.TorusGeometry(6.75,.13,6,16,Math.PI/2);put('g',c,new THREE.Matrix4().makeRotationY(i/12*Math.PI*2).multiply(T(0,60.2,0,0,1,7.6/6.7,1)));}
 cyl('g',1.1,1.5,1.2,0,67.4,0,16);cyl('s',.75,.75,2.2,0,68.6,0,12);dome('g',1.2,1.2,0,70.8,0,16);spire(0,72,0,.35,5);
 box('g',3.2,.1,9,0,1.5,20);info='73 m';
}
if(which==='B'){ // ---------------- The Hall of the Sapphire Pavement: a long crystal nave
 const W=13,L=26,H=11,Y=1.5; for(let i=0;i<5;i++)box('p',(W+7-i*.7)*2,.3,(L+7-i*.7)*2,0,i*.3,0);
 const nb=9,bw=L*2/nb;for(const e of[-1,1])for(let i=0;i<nb;i++){const P=T(e*W,Y,-L+bw*(i+.5),e*Math.PI/2);bay(P,bw+.02,H,bw*.6,H*.62,1.0,true,1.2);const Q=T(e*(W+.7),Y,-L+bw*i,e*Math.PI/2);box('m',1.1,H+2.5,1.6,0,0,0,0,Q);box('g',1.4,.35,1.9,0,H+2.5,0,0,Q);spire(0,H+3.1,0,.42,4.2,Q);
  box('m',.8,.8,3.2,0,H-1.2,-.4,0,Q);}
 for(const e of[-1,1]){box('m',1.8,.9,L*2+1.6,e*W,Y+H,0);box('g',2.0,.22,L*2+1.8,e*W,Y+H+.9,0);box('g',2.0,.22,L*2+1.8,e*W,Y+H-.1,0);}
 box('s',W*2-2.4,.05,L*2-2.4,0,Y,0);box('g',W*2-1.8,.03,L*2-1.8,0,Y,0);for(let i=0;i<nb;i++)for(const e of[-1,1])column(H-.2,.42,e*(W-2.4),Y,-L+bw*(i+.5));for(const e of[-1,1]){box('m',1.4,.8,L*2-2,e*(W-2.4),Y+H-.2,0);box('g',1.6,.16,L*2-2,e*(W-2.4),Y+H+.5,0);}
 // sapphire vault on gold ribs
 const vh=11.5,arc=(r,k)=>{const s=[];for(let i=0;i<=k;i++){const a=Math.PI*i/k;s.push([Math.cos(a)*W,Math.sin(a)*vh]);}return s;};const pr=arc(W,28);
 {const pos=[],id=[];pr.forEach(([x,y])=>{pos.push(x,Y+H+1+y,-L,x,Y+H+1+y,L)});for(let i=0;i<28;i++){const a=i*2;id.push(a,a+1,a+2,a+1,a+3,a+2);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(id);const q=g.toNonIndexed();q.computeVertexNormals();q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count*2),2));B.s.push(q);}
 for(let i=0;i<=nb*2;i++){const c=new THREE.CatmullRomCurve3(pr.map(([x,y])=>new THREE.Vector3(x,Y+H+1+y,-L+i*bw/2)));put('g',new THREE.TubeGeometry(c,36,i%2?.12:.26,6),new THREE.Matrix4());}
 for(let j=2;j<28;j+=3){const [x,y]=pr[j];box('g',.14,.14,L*2,x*1.005,Y+H+1+y,0);} box('g',.7,.7,L*2+1,0,Y+H+vh+.8,0);for(let i=0;i<=nb;i++)spire(0,Y+H+vh+1.5,-L+i*bw,.2,2.4);
 // front and rear walls with a great rose window
 for(const e of[1,-1]){const D=[[0,4.8,6.4],[-7.6,3.0,5.0],[7.6,3.0,5.0]];const s=new THREE.Shape([[-W,0],[W,0],[W,H+1],[-W,H+1]].map(p=>new THREE.Vector2(...p)));if(e>0)for(const [cx,w,sp] of D){const o=new THREE.Path();o.moveTo(cx-w/2,.01);o.lineTo(cx+w/2,.01);o.lineTo(cx+w/2,sp);o.absarc(cx,sp,w/2,0,Math.PI,false);o.lineTo(cx-w/2,.01);s.holes.push(o);}
  const P=T(0,Y,e*L,e>0?0:Math.PI);put('m',new THREE.ExtrudeGeometry(s,{depth:1.2,bevelEnabled:false,curveSegments:24}),P);
  for(const x of[-12.3,-4.6,4.6,12.3]){column(H-.6,.55,x,0,2.1,P);}box('m',2*W+1.2,1.3,3.0,0,H-.5,1.4,0,P);for(const y of[H-.6,H+.8])box('g',2*W+1.5,.24,3.3,0,y,1.4,0,P);for(let i=0;i<17;i++)box('g',.5,.5,.1,-W+.8+i*1.525,H-.05,2.95,0,P);
  if(e>0)for(const [cx,w,sp] of D)for(const [k,q] of[[.2,.2],[.62,.13]]){put('g',new THREE.TorusGeometry(w/2+k,q,8,28,Math.PI),P.clone().multiply(T(cx,sp,1.25)));for(const j of[-1,1])box('g',q*1.8,sp,.26,cx+j*(w/2+k),0,1.25,0,P);}
  const E=T(0,H+1,.55).premultiply(P),f=new THREE.Shape();f.moveTo(-W,0);f.lineTo(W,0);f.absellipse(0,0,W,vh,0,Math.PI,false);put('s',new THREE.ShapeGeometry(f,40),E);
  const el=(k,t)=>put('g',new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(33)].map((_,i)=>{const a=Math.PI*i/32;return new THREE.Vector3(Math.cos(a)*W*k,Math.sin(a)*vh*k,.12);})),48,t,7),E);el(.995,.5);el(.72,.16);el(.44,.16);el(.2,.3);
  for(let i=1;i<18;i++){const a=Math.PI*i/18,k0=.2,k1=.97,x0=Math.cos(a)*W*k0,y0=Math.sin(a)*vh*k0,x1=Math.cos(a)*W*k1,y1=Math.sin(a)*vh*k1,l=Math.hypot(x1-x0,y1-y0);put('g',new THREE.BoxGeometry(i%3?.12:.24,l,.2),E.clone().multiply(T((x0+x1)/2,(y0+y1)/2,.12)).multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(y1-y0,x1-x0)-Math.PI/2)));}
  for(let i=1;i<18;i++){const a=Math.PI*i/18,k=1.07;put('g',new THREE.ConeGeometry(.26,1.5,8),E.clone().multiply(T(Math.cos(a)*W*k,Math.sin(a)*vh*k,-.1)).multiply(new THREE.Matrix4().makeRotationZ(a-Math.PI/2)));}}
 for(const e of[-1,1]){const x=e*(W+2.6),z=L-1;box('m',6,21,6,x,Y,z);for(const y of[7,14,20.6])box('g',6.4,.35,6.4,x,Y+y,z);for(let k=0;k<4;k++){const P=T(x,Y,z,k*Math.PI/2).multiply(T(0,0,3.06));for(const y of[1.6,8.4,15])bay(P.clone().multiply(T(0,y,-.01)),3.4,5,1.7,3,.05,true,.4);}
  cyl('m',2.5,2.9,4.5,x,Y+21,z,8);cyl('s',2.2,2.2,3.4,x,Y+21.6,z,8);for(let k=0;k<8;k++){const a=k/8*Math.PI*2+Math.PI/8;box('g',.3,4.6,.3,x+Math.sin(a)*2.65,Y+21,z+Math.cos(a)*2.65,a);}cyl('g',.05,3.1,11,x,Y+25.5,z,8);spire(x,Y+36,z,.2,3);}
 info='41 m';
}
if(which==='C'){ // ---------------- The Cloister of the Watchers: a ring around a garden, a sapphire dome at its heart
 steps(34,4,1.2);const Y=1.2,n=32,ro=30.5,ri=21;const w=2*ro*Math.tan(Math.PI/n)+.02,wi=2*ri*Math.tan(Math.PI/n)+.02;
 ring(n,ro,(P,a,i)=>{const g=i%8===0;if(!g){bay(P.clone().multiply(T(0,Y,0)),w,7.4,w*.6,4.6,.9,true,1.1);bay(P.clone().multiply(T(0,Y+8,0)),w,5.4,w*.46,3.1,.9,true,.9);}
  const e=new THREE.Matrix4().makeRotationY(a+Math.PI/n).multiply(T(0,0,ro/Math.cos(Math.PI/n)));box('m',.9,14.4,.8,0,Y,.05,0,e);box('g',1.2,.35,1.0,0,Y+7.3,.05,0,e);spire(0,Y+15.4,0,.3,2.4,e);});
 ring(n,ri,(P,a,i)=>{const Q=P.clone().multiply(T(0,0,0,Math.PI));if(i%8){bay(Q.clone().multiply(T(0,Y,0)),wi,7.4,wi*.66,4.7,.7,false);bay(Q.clone().multiply(T(0,Y+8,0)),wi,5.4,wi*.56,3.0,.7,false,.9);}});
 const flat=(k,r0,r1,y,h)=>{const s=new THREE.Shape();s.absarc(0,0,r1,0,Math.PI*2,false);const o=new THREE.Path();o.absarc(0,0,r0,0,Math.PI*2,true);s.holes.push(o);put(k,new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:64}).rotateX(-Math.PI/2),T(0,y,0));};
 flat('m',ri-.3,ro+.7,Y+7.4,.6);flat('m',ri-.5,ro+1.0,Y+13.4,.9);for(const y of[7.5,8.0,13.5,14.3]){torus('g',ro+(y>9?1.05:.75),.16,0,Y+y,0,96);torus('g',ri-(y>9?.55:.35),.12,0,Y+y,0,96);}
 {const pts=[[ri-.2,0],[ri+3.2,2.8],[(ri+ro)/2+.3,3.5],[ro-2.4,2.6],[ro+.6,0]];lathe('s',pts.reverse(),96,0,Y+14.4,0);ring(32,0,(P)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(0,p[1]+.06,p[0])));put('g',new THREE.TubeGeometry(c,14,.13,5),P.clone().multiply(T(0,Y+14.4,0)));});}
 // four gate houses
 for(let k=0;k<4;k++){const P=new THREE.Matrix4().makeRotationY(k*Math.PI/2);for(const [r,s]of[[ro+1.2,0],[ri-1.0,Math.PI]])bay(P.clone().multiply(T(0,Y,r,s)),9.2,15.4,4.6,7.4,1.6,false);for(const e of[-1,1]){box('m',1.2,15.4,ro-ri+2.2,e*4.1,Y,(ro+ri)/2+.1,0,P);cyl('m',1.6,1.6,21,e*5.2,Y,ro+.6,20,P);for(const y of[7.4,14.8,20.6])cyl('g',1.85,1.85,.35,e*5.2,Y+y,ro+.6,20,P);cyl('s',1.25,1.25,2.4,e*5.2,Y+21,ro+.6,12,P);dome('g',1.7,2.0,e*5.2,Y+23.4,ro+.6,16,P);spire(e*5.2,Y+25.3,ro+.6,.18,2.4,P);}
  box('m',9.4,.9,ro-ri+3,0,Y+15.4,(ro+ri)/2,0,P);box('g',9.6,.2,ro-ri+3.2,0,Y+16.3,(ro+ri)/2,0,P);const tri=new THREE.Shape([[-5,0],[5,0],[0,3.4]].map(p=>new THREE.Vector2(...p)));put('m',new THREE.ExtrudeGeometry(tri,{depth:ro-ri+2.6,bevelEnabled:false}),P.clone().multiply(T(0,Y+16.5,ri-1.3)));}
 // the reading rotunda, joined to the ring by four covered walks
 cyl('p',12.5,12.5,.5,0,Y,0,64);ring(16,10.6,(P)=>column(8.2,.5,0,Y+.5,0,P));cyl('p',7.6,7.6,.2,0,Y+.5,0,48);const nr=12,rr=8,wr=2*rr*Math.tan(Math.PI/nr)+.02;ring(nr,rr,(P,a,i)=>bay(P.clone().multiply(T(0,Y+.5,0)),wr,8.6,wr*.55,5.4,.6,i%3!==0,i%3?1.2:0));
 cyl('m',11.6,11.6,1.0,0,Y+8.7,0,64);torus('g',11.65,.18,0,Y+8.8,0);torus('g',11.65,.18,0,Y+9.7,0);cyl('m',8.4,8.4,4.2,0,Y+9.7,0,48);ring(16,8.42,(P)=>bay(P.clone().multiply(T(0,Y+10,0)),2.2,3.6,1.1,2.0,.05,true,.5));torus('g',8.6,.22,0,Y+13.9,0);dome('s',8.5,9.6,0,Y+13.9,0);for(let i=0;i<16;i++)put('g',new THREE.TorusGeometry(8.56,.14,6,18,Math.PI/2),new THREE.Matrix4().makeRotationY(i/16*Math.PI*2).multiply(T(0,Y+13.9,0,0,1,9.6/8.5,1)));cyl('g',1.2,1.7,.9,0,Y+23.2,0,16);cyl('s',.9,.9,2.0,0,Y+24.1,0,12);dome('g',1.4,1.5,0,Y+26.1,0,16);spire(0,Y+27.5,0,.25,3.4);
 for(let k=0;k<4;k++){const P=new THREE.Matrix4().makeRotationY(k*Math.PI/2);box('p',4,.22,9.5,0,Y,15.8,0,P);const Q=new THREE.Matrix4().makeRotationY(k*Math.PI/2+Math.PI/4);put('w',new THREE.CircleGeometry(3.1,40).rotateX(-Math.PI/2),Q.clone().multiply(T(0,Y+.42,16.4)));put('g',new THREE.TorusGeometry(3.2,.2,8,48).rotateX(Math.PI/2),Q.clone().multiply(T(0,Y+.4,16.4)));put('m',new THREE.CylinderGeometry(3.45,3.6,.4,48,1,true),Q.clone().multiply(T(0,Y+.2,16.4)));}
 info='32 m';
}
// ---- materials
const cv=document.createElement('canvas');cv.width=cv.height=1024;const c=cv.getContext('2d');c.fillStyle='#f4eee4';c.fillRect(0,0,1024,1024);let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<70;i++){let x=rnd()*1024,y=rnd()*1024,a=rnd()*6.28;c.strokeStyle=i%3?`rgba(190,176,160,${.12+rnd()*.2})`:`rgba(196,146,78,${.4+rnd()*.4})`;c.lineWidth=.6+rnd()*2;for(const ox of[0])for(let k=0;k<60;k++){c.beginPath();c.moveTo(x,y);a+=(rnd()-.5)*.8;x+=Math.cos(a)*12;y+=Math.sin(a)*12;c.lineTo(x,y);c.stroke();}}
const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
const gv=document.createElement('canvas');gv.width=gv.height=1024;const q=gv.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){const h=218+rnd()*16,l=26+rnd()*20;const g=q.createRadialGradient(i*128+64,j*128+64,4,i*128+64,j*128+64,92);g.addColorStop(0,`hsl(${h-14},88%,${l+26}%)`);g.addColorStop(1,`hsl(${h},86%,${l}%)`);q.fillStyle=g;q.fillRect(i*128,j*128,128,128);}q.strokeStyle='rgba(226,190,104,.85)';q.lineWidth=3;for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){q.beginPath();q.arc(i*128,j*128,64,0,7);q.stroke();q.beginPath();q.arc(i*128+64,j*128+64,26,0,7);q.stroke();}
const gt=new THREE.CanvasTexture(gv);gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.colorSpace=THREE.SRGBColorSpace;gt.anisotropy=8;
const mats={m:new THREE.MeshStandardMaterial({map:tex,color:0xf1ebe2,roughness:.38,metalness:0,envMapIntensity:.8}),p:new THREE.MeshStandardMaterial({map:tex,color:0xe9e4ea,roughness:.5,envMapIntensity:.7}),g:new THREE.MeshStandardMaterial({color:0xd8a032,roughness:.28,metalness:.7,envMapIntensity:1.3,emissive:0x5a3a06,emissiveIntensity:.35}),s:new THREE.MeshStandardMaterial({map:gt,color:0xdfe6ff,roughness:.14,metalness:.15,envMapIntensity:1.2,emissive:0xffffff,emissiveMap:gt,emissiveIntensity:.22,side:THREE.DoubleSide}),w:new THREE.MeshStandardMaterial({color:0x6fb4e8,roughness:.08,metalness:.1,envMapIntensity:1.4})};
const G=new THREE.Group();G.name='Concept_Study';let tris=0,draws=0;for(const k in B){if(!B[k].length)continue;let n=0;B[k].forEach(g=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;for(const g of B[k]){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);o+=g.attributes.position.count;g.dispose();}
 for(let i=0;i<n;i++){const ax=Math.abs(N[i*3]),ay=Math.abs(N[i*3+1]),az=Math.abs(N[i*3+2]);const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(ay>ax&&ay>az){U[i*2]=x/11;U[i*2+1]=z/11;}else if(ax>az){U[i*2]=z/11;U[i*2+1]=y/11;}else{U[i*2]=x/11;U[i*2+1]=y/11;}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));const m=new THREE.Mesh(g,mats[k]);m.name='Concept_'+k;m.frustumCulled=false;G.add(m);tris+=n/3;draws++;}
G.position.set(@X@,.25,@Z@);G.rotation.y=@R@;scene.add(G);return which+' '+info+' tris '+Math.round(tris)+' draws '+draws;})()
