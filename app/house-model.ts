import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

const walnut=0x76452d, oak=0xb47b4a, light=0xfdf0d7, linen=0xf2dabc,
  green=0x176855, gold=0xe5a742, clay=0xa54934, dark=0x302f2b, jade=0x77a08a;
const half=Math.PI/2;

// Batch the small decorative parts into one vertex-coloured mesh per rigid assembly.
class Assembly {
  parts:T.BufferGeometry[]=[];
  add(shape:T.BufferGeometry,color:number,x:number,y:number,z:number,rx=0,ry=0,rz=0){
    const geo=shape.index?shape.toNonIndexed():shape;
    const count=geo.getAttribute('position').count;
    const c=new T.Color(color), colors=new Float32Array(count*3);
    for(let i=0;i<count;i++)c.toArray(colors,i*3);
    geo.setAttribute('color',new T.BufferAttribute(colors,3));
    geo.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z);
    this.parts.push(geo);
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,c:number,r=0,ry=0,rx=0){
    this.add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry);
  }
  round(x:number,y:number,z:number,r:number,h:number,c:number,base=r){
    this.add(new T.CylinderGeometry(r,base,h,24),c,x,y,z);
  }
  ball(x:number,y:number,z:number,w:number,h:number,d:number,c:number,tilt=0,turn=0){
    this.add(new T.SphereGeometry(1,12,8).scale(w,h,d),c,x,y,z,tilt,turn);
  }
  plant(x:number,y:number,z:number,s=1){
    this.round(x,y+.23*s,z,.28*s,.46*s,clay,.21*s);
    this.round(x,y+.47*s,z,.295*s,.07*s,oak);
    this.round(x,y+.51*s,z,.25*s,.01*s,walnut);
    for(let i=0;i<12;i++){
      const a=i*2.4,t=i/12;
      this.ball(x+Math.sin(a)*.24*s,y+(.73+.27*t)*s,z+Math.cos(a)*.24*s,
        .12*s,.45*s,.058*s,[0x498642,0x235936,0x8baf50][i%3],1.05-.75*t,a);
    }
  }
  lamp(x:number,y:number,z:number){
    this.round(x,y+.05,z,.14,.07,gold);
    this.round(x,y+.25,z,.036,.42,walnut);
    this.round(x,y+.49,z,.14,.28,0xffdb8a,.22);
    this.round(x,y+.64,z,.08,.02,light);
  }
  rug(x:number,z:number,w:number,d:number,c:number){
    this.box(x,.018,z,w,.032,d,c);
    this.box(x,.037,z,w-.13,.009,d-.13,linen);
    this.box(x,.044,z,w-.21,.009,d-.21,c);
    for(const side of [-1,1])for(let i=0;i<17;i++)
      this.box(x-w*.45+i*w*.9/16,.05,z+side*(d/2-.23),.067,.008,.067,linen,0,.785);
  }
  window(x:number,z:number,turn=0){
    const part=(offset:number,y:number,w:number,h:number,c:number,d:number)=>
      this.box(x+offset*Math.cos(turn),y,z-offset*Math.sin(turn),w,h,d,c,0,turn);
    part(0,1.03,2.32,1.14,0xf9ecbd,.095);
    for(const k of [-1.16,-.39,.39,1.16])part(k,1.03,.065,1.27,walnut,.13);
    part(0,1.65,2.4,.08,walnut,.14);
    part(0,.44,2.5,.10,oak,.26);
  }
  mesh(material:T.Material){
    const geometry=mergeGeometries(this.parts);
    this.parts.forEach(g=>g.dispose());
    this.parts=[];
    const object=new T.Mesh(geometry,material);
    object.castShadow=object.receiveShadow=true;
    return object;
  }
}

function floorTexture(tile:boolean){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d')!;
  let seed=47;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  c.fillStyle=tile?'#bfa98b':'#805636';c.fillRect(0,0,512,512);
  const h=tile?64:23,w=tile?64:175;
  for(let y=0;y<512;y+=h){
    for(let x=tile?0:-random()*w;x<512;x+=w){
      c.fillStyle=tile?'hsl(38 38% '+(79+random()*8)+'%)':'hsl(31 50% '+(52+random()*12)+'%)';
      c.fillRect(x,y,w-1,h-1);
      if(!tile)for(let j=0;j<18;j++){
        c.fillStyle=random()>.48?'#fff2c526':'#57260719';
        c.fillRect(x+random()*w*.45,y+random()*h,w*random()*.55,.9);
      }
    }
  }
  for(let i=0;i<4;i++){
    const grad=c.createLinearGradient(0,0,0,56);
    grad.addColorStop(0,'#48230985');grad.addColorStop(1,'#48230900');
    c.fillStyle=grad;c.fillRect(0,0,512,56);c.translate(512,0);c.rotate(half);
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  return tex;
}

function architecture(i:number,a:Assembly){
  a.box(0,-.14,0,5,.24,5,walnut);
  a.box(0,.62,-2.43,5,1.24,.14,linen);
  a.box(0,1.26,-2.43,5,.06,.16,oak);
  a.box(0,.085,-2.34,4.9,.17,.05,walnut);
  for(const side of [-1,1]){
    const x=side*2.44;
    for(const [z,d] of [[-1,2.86],[2.07,.86]]){
      a.box(x,.38,z,.12,.76,d,light);
      a.box(x,.79,z,.135,.06,d,oak);
    }
  }
  for(const x of [-1,1])a.box(x*1.52,.13,2.45,1.95,.26,.10,linen);
  if(i===5)a.window(2.36,-.2,half);
  if(i===4)a.window(0,-2.31);
}

function furnish(i:number,a:Assembly,b:Assembly){
  switch(i){
    case 0:{ // Bed and side tables move together.
      a.rug(0,0,3.7,3.9,0x9b604a);
      a.plant(-1.96,0,1.95,.79);
      for(const x of [-.65,0,.65]){
        a.box(x,1.27,-2.32,.52,.73,.055,walnut);
        a.box(x,1.27,-2.285,.44,.65,.025,light);
        a.ball(x,1.29,-2.26,.154,.22,.014,x===0?green:clay);
      }
      b.box(0,.27,0,2.32,.42,2.85,walnut,.06);
      b.box(0,.79,-1.42,2.47,1.33,.14,oak,.06);
      for(let j=-2;j<=2;j++)b.box(j*.45,.99,-1.32,.43,.8,.14,linen,.07);
      b.box(0,.61,0,2.28,.37,2.78,light,.15);
      b.box(0,.81,.37,2.32,.24,2.03,jade,.10);
      b.box(0,.95,.95,2.32,.085,.46,0xf5d39e,.04);
      b.box(0,.95,-.44,2.28,.10,.32,0x9cbdab,.04);
      for(const s of [-1,1]){
        b.box(s*.55,.91,-.92,.97,.29,.55,light,.13,s*.07);
        b.box(s*1.58,.38,-1.11,.62,.69,.6,oak,.045);
        b.lamp(s*1.58,.73,-1.11);
      }
      return (t:number)=>{
        const x=Math.max(0,(t-.79)/.21);
        return [x*.7,0,-.66*Math.max(0,1-t/.21),-half*T.MathUtils.clamp((t-.21)/.58,0,1)];
      };
    }
    case 1:{ // A sliding window panel opens over the fixed pane.
      a.window(0,-2.28);
      a.box(-.08,.31,-1.32,2.66,.6,1.42,light,.25);
      a.box(-.08,.61,-1.32,2.4,.105,1.15,0x93cfc9,.05);
      for(const x of [-1.36,1.2])a.box(x,.65,-1.32,.17,.18,1.34,light,.07);
      for(const z of [-1.94,-.70])a.box(-.08,.65,z,2.56,.18,.16,light,.07);
      a.round(-.08,.84,-2.05,.04,.58,gold);
      a.box(-.08,1.11,-1.91,.09,.09,.34,gold);
      a.box(1.85,.42,.36,.82,.84,1.96,oak,.04);
      a.box(1.85,.88,.36,.91,.09,2.03,light,.04);
      a.round(1.81,1.01,.36,.33,.17,light,.24);
      a.round(1.81,1.10,.36,.25,.012,0xb9ccc4);
      a.round(2.13,1.12,.36,.037,.4,gold);
      a.plant(1.76,.94,-.31,.5);
      a.box(-1.94,.43,.8,.34,.86,.7,light,.06);
      a.ball(-1.51,.32,.8,.5,.27,.35,light);
      a.rug(0,.54,1.36,1.03,green);
      a.plant(-1.91,0,-1.72);
      a.box(-.56,1.07,-2.19,1.08,1,.05,0xb5d6cd);
      b.box(0,1.07,-2.08,1.12,1.09,.07,0x78b0ac);
      for(const x of [-.56,.56])b.box(x,1.07,-2.02,.06,1.15,.08,walnut);
      for(const y of [.53,1.61])b.box(0,y,-2.02,1.14,.06,.08,walnut);
      b.box(.44,1.04,-1.98,.05,.29,.075,gold);
      return (t:number)=>[.56-1.1*t,0,0,0];
    }
    case 2:{
      a.plant(-1.94,0,1.83);
      a.rug(.15,1,2.18,1.68,clay);
      b.box(0,.29,0,1.98,.53,1.11,walnut,.05);
      b.box(0,.61,0,2.13,.14,1.23,gold,.035);
      b.box(0,1.24,-.47,1.92,1.27,.13,clay);
      for(const x of [-.88,.88]){
        b.round(x,1.25,.4,.08,1.25,gold);
        b.round(x,1.78,.4,.15,.16,oak);
        b.round(x,1.94,.4,.11,.22,gold,.17);
      }
      b.box(0,1.93,0,2.11,.16,1.22,walnut,.04);
      for(let k=0;k<4;k++)b.box(0,2.05+k*.083,0,1.87-k*.37,.10,1.02-k*.18,gold,.03);
      b.ball(0,2.45,0,.11,.16,.11,gold);
      for(let j=-5;j<=5;j++)b.ball(j*.146,1.84-.14*Math.cos(j*.5),.53,.083,.09,.083,j%2?gold:0xe56c12);
      b.ball(0,1.27,-.31,.43,.43,.10,gold);
      for(const x of [-.56,0,.56]){
        b.round(x,.72,.13,.17,.09,gold);
        b.ball(x,.83,.13,.074,.12,.074,0xffcf61);
      }
      return (t:number)=>[-1.14+t*2.28,0,-1.57,0];
    }
    case 3:{
      for(let j=0;j<6;j++){
        const x=-1.9+j*.76;
        a.box(x,.49,-1.75,.74,.97,1.05,green,.024);
        a.box(x,.82,-1.2,.26,.035,.047,gold);
      }
      a.box(0,1,-1.75,4.64,.12,1.18,light,.04);
      a.box(-1.81,.48,-.28,1.01,.96,1.92,green,.03);
      a.box(-1.81,1,-.28,1.11,.12,1.95,light,.04);
      a.box(1.43,1.07,-1.7,1.09,.04,.76,0x969e9d,.02);
      a.box(1.43,1.11,-1.7,.95,.05,.62,0x627676,.02);
      a.round(1.43,1.31,-2.11,.038,.5,gold);a.box(1.43,1.54,-1.98,.09,.08,.3,gold);
      a.plant(-1.85,1.07,.28,.71);
      a.round(-1.83,1.12,-.48,.3,.1,light);
      for(let j=0;j<5;j++)a.ball(-1.86+.16*Math.sin(j*1.35),1.26,-.48+.16*Math.cos(j*1.35),.105,.11,.11,j%2?clay:gold);
      a.rug(.35,.25,1.15,2.1,0x9d633c);
      b.box(0,1.115,0,1.23,.10,.8,dark,.045);
      for(const x of [-.29,.29])for(const z of [-.18,.18]){
        b.round(x,1.18,z,.155,.043,0xbdb7a4);b.round(x,1.21,z,.11,.028,dark);
      }
      return (t:number)=>[.14-t*1.32,Math.sin(t*Math.PI)*.1,-1.71,0];
    }

    case 4:{
      a.plant(-1.85,0,-1.98,.78);
      a.plant(1.86,0,-1.86);
      a.rug(0,-.45,2.53,2.85,0xb89168);
      a.round(.34,.29,-.86,.53,.47,walnut,.38);
      a.round(.34,.56,-.86,.63,.09,oak);
      a.plant(.34,.61,-.86,.5);
      a.box(1.96,.31,-.27,.63,.58,2.16,oak,.045);
      a.box(2.05,1,-.27,.08,1,1.82,dark,.03);
      b.box(0,.34,0,2.91,.48,1,linen,.1);
      b.box(0,.76,-.43,2.94,.89,.26,linen,.1);
      for(const x of [-1.37,1.37])b.box(x,.61,0,.22,.67,1.08,light,.08);
      for(const x of [-.83,0,.83]){
        b.box(x,.59,.09,.81,.25,.83,light,.09);
        b.box(x,.91,-.26,.8,.64,.23,light,.08,0,-.17);
      }
      for(const s of [-1,1])b.box(s*.94,.94,.02,.48,.5,.24,s===1?green:clay,.09,s*.26,-.24);
      // Swing around the front of the coffee table, then slide along the west wall.
      return (t:number)=>[-1.76*Math.min(1,t*1.55),0,1.62-1.48*Math.min(1,t*1.45),half*Math.min(1,t*1.3)];
    }
    default:{
      a.box(0,1.31,-2.17,3.12,.1,.35,walnut);
      for(let j=0;j<12;j++){
        a.box(-1.33+j*.115,1.56,-2.16,.106,.4+.09*Math.sin(j*3),.23,[clay,green,walnut,gold][j%4]);
      }
      a.plant(1.23,1.38,-2.16,.68);
      a.plant(-1.82,0,-1.81,1.18);
      a.rug(-.49,.53,2.23,2.35,jade);
      b.box(0,.87,-.56,2.59,.13,1.13,oak,.045);
      for(const x of [-1.14,1.14])b.box(x,.43,-.56,.12,.86,1.02,walnut);
      b.box(0,.96,-.54,.86,.06,.55,0x544d43);
      b.box(0,1.24,-.85,.86,.57,.064,dark,.02,0,-.12);
      b.box(0,1.24,-.81,.79,.49,.016,0x90c5c3,0,0,-.12);
      b.lamp(-.93,.94,-.75);
      b.box(.89,.965,-.36,.43,.05,.5,clay,.02,-.13);
      b.round(0,.27,.63,.06,.49,dark);
      b.round(0,.06,.63,.39,.08,dark);
      b.box(0,.55,.63,.85,.18,.78,green,.09);
      b.box(0,.93,.97,.85,.82,.15,green,.07,0,.12);
      return (t:number)=>[1.11*(1-t),0,-.22-.87*t,-half*(1-t)];
    }
  }
}

export function createHouse(canvas:HTMLCanvasElement,gl:WebGL2RenderingContext){
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-8,8,5.33,-5.33,.1,80);
  const sun=new T.DirectionalLight(0xffeed5,2.12);
  sun.position.set(-6,14,7);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.2,far:33});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.021;
  sun.shadow.bias=-.0002;
  scene.add(sun,new T.HemisphereLight(0xfff8ef,0xe1b68b,1.8));
  const surfaces=[floorTexture(false),floorTexture(true)];
  const floors=surfaces.map(map=>new T.MeshLambertMaterial({map}));
  const finish=new T.MeshLambertMaterial({vertexColors:true});
  const rooms=Array.from({length:6},(_,i)=>{
    const root=new T.Group();
    root.position.set((i%3-1)*5,0,i<3?-2.5:2.5);
    const floor=new T.Mesh(new T.PlaneGeometry(5,5),floors[i===1||i===3?1:0]);
    floor.rotation.x=-half;
    floor.receiveShadow=true;
    const a=new Assembly(), b=new Assembly();
    architecture(i,a);
    const position=furnish(i,a,b);
    const moving=b.mesh(finish);
    root.add(floor,a.mesh(finish),moving);
    scene.add(root);
    return {root,moving,position};
  });

  // Camera and furniture share an interruptible timeline. Render only when changing.
  let frame=0, size=0;
  const state={x:0,z:0,zoom:0,yaw:0,progress:[0,0,0,0,0,0]};
  function render(){
    const w=canvas.clientWidth;
    if(size!==w&&w>0){size=w;renderer.setSize(w,Math.round(w*2/3),false)}
    const {x,z,zoom,yaw,progress}=state;
    const pitch=1.265-.64*zoom;
    const target=new T.Vector3(x,.12+.65*zoom,z);
    camera.position.setFromSphericalCoords(25,half-pitch,yaw).add(target);
    camera.lookAt(target);
    camera.zoom=16/(16-7.7*zoom+Math.abs(Math.sin(2*yaw))*1.12);
    camera.updateProjectionMatrix();
    rooms.forEach(({root,moving,position},i)=>{
      const [px,py,pz,angle]=position(progress[i]);
      moving.position.set(px,py,pz);
      moving.rotation.y=angle;
      const distance=Math.hypot(x-root.position.x,z-root.position.z);
      root.scale.setScalar(1-T.MathUtils.smoothstep(distance,1.7,3.4)*T.MathUtils.smoothstep(zoom,.30,.87));
      root.visible=root.scale.x>.001;
    });
    renderer.render(scene,camera);
  }
  const observer=new ResizeObserver(render);
  observer.observe(canvas);
  render();
  return {
    change(index:number,after:boolean,angle:number,step:number,instant:boolean,auto:boolean){
      cancelAnimationFrame(frame);
      const origin={...state,progress:state.progress.slice()};
      const selected=rooms[index]?.root.position;
      const end={x:selected?.x??0,z:selected?.z??0,zoom:selected?1:0,yaw:selected?angle:0};
      const travel=Math.hypot(end.x-state.x,end.z-state.z)>.01||end.zoom!==state.zoom;
      const duration=instant?0:travel?850:420;
      const delay=auto?duration+230:0;
      const changing=origin.progress.some((p,i)=>p!==(selected?Number(i===index&&after):Number(i===5&&step===2)));
      const finishTime=instant?0:Math.max(duration,auto||changing?delay+1150:0);
      const start=performance.now();
      const tick=(time:number)=>{
        const elapsed=Math.max(0,time-start);
        const u=duration?T.MathUtils.smootherstep(elapsed,0,duration):1;
        for(const key of ['x','z','yaw','zoom'] as const)
          state[key]=T.MathUtils.lerp(origin[key],end[key],u);
        // Pull back slightly while travelling between adjacent rooms.
        if(travel&&origin.zoom>.85&&selected)state.zoom-=.76*Math.sin(u*Math.PI);
        state.progress=origin.progress.map((value,i)=>{
          if(auto&&travel&&i===index&&!instant&&elapsed<duration)
            return value*(1-u);
          const goal=selected?Number(i===index&&after):Number(i===5&&step===2);
          const p=instant?1:T.MathUtils.smootherstep(elapsed,i===index?delay:0,(i===index?delay:0)+1150);
          return T.MathUtils.lerp(auto&&travel&&i===index?0:value,goal,p);
        });
        render();
        if(elapsed<finishTime)frame=requestAnimationFrame(tick);
      };
      tick(start);
    },
    dispose(){
      observer.disconnect();
      cancelAnimationFrame(frame);
      scene.traverse(obj=>{if(obj instanceof T.Mesh)obj.geometry.dispose()});
      [...surfaces,...floors,finish,sun.shadow,renderer].forEach(item=>item.dispose());
    }
  };
}
