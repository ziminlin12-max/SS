/* An original, interactive sculpture for the SS-Ai creative field guide. */
(() => {
  'use strict';
  const host = document.getElementById('heroScene');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!host || !window.THREE) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'}); }
  catch { return; }
  const T = THREE;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);
  host.classList.add('scene-ready');
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, .1, 100);
  camera.position.set(0, 0, 10.5);
  const environment = new T.Scene();
  environment.background = new T.Color('#c8ccba');
  const room = new T.Mesh(new T.BoxGeometry(30,30,30),new T.MeshBasicMaterial({color:'#a1a894',side:T.BackSide}));
  environment.add(room);
  [[0,8,0,12,4],[0,-6,0,12,3],[-7,0,2,3,14],[6,0,-2,4,12],[0,0,10,10,9]].forEach(([x,y,z,w,h],i)=>{
    const softbox = new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:i===1?'#555e42':'#ffffff',side:T.DoubleSide}));
    softbox.position.set(x,y,z); softbox.lookAt(0,0,0); environment.add(softbox);
  });
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(environment, .025);
  scene.environment = env.texture;
  environment.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});pmrem.dispose();
  scene.add(new T.AmbientLight('#e8eed9', .9));
  const key = new T.DirectionalLight('#ffffff', 3);key.position.set(-4,6,8);scene.add(key);
  const rim = new T.DirectionalLight('#e8ff91', 2.5);rim.position.set(6,2,-4);scene.add(rim);
  const sculpture = new T.Group();scene.add(sculpture);
  const chrome = new T.MeshPhysicalMaterial({color:'#dce2d1',metalness:1,roughness:.19,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:1.9});
  const lime = new T.MeshPhysicalMaterial({color:'#b5ed00',metalness:.12,roughness:.23,clearcoat:1,clearcoatRoughness:.1,envMapIntensity:1.1});
  const dark = new T.MeshPhysicalMaterial({color:'#242a1c',metalness:.8,roughness:.2,clearcoat:1,envMapIntensity:1.8});
  class KnotSegment extends T.Curve {
    constructor(start,end){super();this.start=start;this.end=end;}
    getPoint(t,target=new T.Vector3()){
      const a=this.start+(this.end-this.start)*t;
      const r=1.65+.53*Math.cos(3*a);
      return target.set(r*Math.cos(2*a),r*Math.sin(2*a),.72*Math.sin(3*a));
    }
  }
  const parts=[];
  const count=12;
  const fullGeometry=new T.TubeGeometry(new KnotSegment(0,Math.PI*2),count*36,.32,28,true);
  const fullIndex=fullGeometry.index.array;
  const indicesPerPart=36*28*6;
  for(let i=0;i<count;i++){
    const start=i/count*Math.PI*2,end=(i+1)/count*Math.PI*2+.006;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',fullGeometry.getAttribute('position'));
    geometry.setAttribute('normal',fullGeometry.getAttribute('normal'));
    geometry.setAttribute('uv',fullGeometry.getAttribute('uv'));
    geometry.setIndex(new T.BufferAttribute(fullIndex.slice(i*indicesPerPart,(i+1)*indicesPerPart),1));
    const mesh=new T.Mesh(geometry,i%4===0||i%4===1?lime:chrome);
    const midpoint=new KnotSegment(start,end).getPoint(.5).normalize();
    mesh.userData.direction=midpoint;
    mesh.userData.phase=i*.7;
    // Include the actual tube silhouette and its thickness. Each segment shares
    // the full tube attributes, so keep only this segment's vertex rings.
    const frameSamples=[];
    for(let ring=i*36;ring<=(i+1)*36;ring++){
      for(let radial=0;radial<28;radial++)frameSamples.push(ring*29+radial);
    }
    mesh.userData.frameSamples=frameSamples;
    sculpture.add(mesh);parts.push(mesh);
  }
  const core=new T.Mesh(new T.IcosahedronGeometry(.49,3),dark);sculpture.add(core);
  const raycaster=new T.Raycaster();
  const pointerNdc=new T.Vector2();
  const hitSculpture=event=>{
    const bounds=renderer.domElement.getBoundingClientRect();
    if(!bounds.width||!bounds.height)return false;
    pointerNdc.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1);
    raycaster.setFromCamera(pointerNdc,camera);
    return raycaster.intersectObjects([...parts,core],false).length>0;
  };
  const orbit=new T.Group();scene.add(orbit);
  const ring=new T.Mesh(new T.TorusGeometry(2.85,.008,6,160),new T.MeshBasicMaterial({color:'#87916e',transparent:true,opacity:.5}));
  ring.rotation.set(1.2,.3,.3);orbit.add(ring);
  const satellites=[];
  [0,1,2].forEach((i)=>{
    const small=new T.Mesh(new T.SphereGeometry(i===0?.11:.065,18,18),i===0?lime:chrome);
    satellites.push(small);orbit.add(small);
  });
  const framePoint=new T.Vector3();
  function centerSculpture(){
    // The knot's origin is not the middle of its visible silhouette once it
    // turns. Shift the camera's framing, rather than moving the sculpture,
    // to keep its visible horizontal midpoint at the hero canvas midpoint.
    camera.projectionMatrix.elements[8]=0;
    camera.updateMatrixWorld();
    sculpture.updateWorldMatrix(true,true);
    let left=Infinity,right=-Infinity;
    parts.forEach(part=>{
      const positions=part.geometry.getAttribute('position');
      part.userData.frameSamples.forEach(index=>{
        framePoint.fromBufferAttribute(positions,index).applyMatrix4(part.matrixWorld).project(camera);
        left=Math.min(left,framePoint.x);right=Math.max(right,framePoint.x);
      });
    });
    camera.projectionMatrix.elements[8]=(left+right)*.5;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  let width=0,height=0,mouseX=0,mouseY=0,rotX=0,rotY=0,expanded=false,explosion=0,scroll=0,visible=true,raf;
  function resize(){
    width=host.clientWidth;height=host.clientHeight;
    if(!width||!height)return;
    renderer.setSize(width,height,false);camera.aspect=width/height;
    camera.position.z=width<height?11.6:10.5;
    camera.updateProjectionMatrix();
  }
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);resize();
  host.removeAttribute('aria-hidden');
  host.setAttribute('role','button');
  host.setAttribute('tabindex','0');
  host.setAttribute('aria-label','灵感雕塑，点击展开或组合');
  host.setAttribute('aria-pressed','false');
  const toggleSculpture=()=>{
    expanded=!expanded;
    host.setAttribute('aria-pressed',String(expanded));
    if(reduce){explosion=expanded?1:0;render(performance.now());}
  };
  host.addEventListener('click',event=>{if(hitSculpture(event))toggleSculpture();});
  host.addEventListener('keydown',event=>{
    if(event.key!=='Enter'&&event.key!==' ')return;
    event.preventDefault();toggleSculpture();
  });
  renderer.domElement.addEventListener('pointermove',event=>{renderer.domElement.style.cursor=hitSculpture(event)?'pointer':'default';},{passive:true});
  renderer.domElement.addEventListener('pointerleave',()=>{renderer.domElement.style.cursor='default';});
  addEventListener('pointermove',e=>{mouseX=(e.clientX/innerWidth-.5)*2;mouseY=(e.clientY/innerHeight-.5)*2},{passive:true});
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!raf)render(performance.now())},{rootMargin:'150px'});observer.observe(host);
  window.SSAIScene={setProgress(p){scroll=p;},setExpanded(v){expanded=v;}};
  const start=performance.now();
  function render(now){
    raf=0;if(!visible||document.hidden)return;
    const time=(now-start)*.001;
    rotX+=(mouseY*.14-rotX)*.035;rotY+=(mouseX*.25-rotY)*.035;
    explosion+=((expanded?1:0)-explosion)*.045;
    const spin=reduce?0:time*.065;
    sculpture.rotation.set(.36+rotX+scroll*.38,.15+rotY+spin,-.43+scroll*.7);
    sculpture.position.set(0,.22+Math.sin(time*.65)*.04-scroll*.35,0);
    sculpture.scale.setScalar(1-scroll*.11);
    parts.forEach((part,i)=>{
      part.position.copy(part.userData.direction).multiplyScalar(explosion*(.8+Math.sin(i)*.16));
      part.rotation.set(explosion*Math.sin(i)*.12,explosion*Math.cos(i)*.15,explosion*Math.sin(i*.5)*.1);
    });
    orbit.rotation.z=-spin*.4;
    satellites.forEach((s,i)=>{const t=time*.12+i*2.1;s.position.set(Math.cos(t)*2.85,Math.sin(t)*1.15,Math.sin(t)*2.1)});
    centerSculpture();
    renderer.render(scene,camera);
    if(!reduce)raf=requestAnimationFrame(render);
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible&&!raf)render(performance.now())});
  render(performance.now());
})();
