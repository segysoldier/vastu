import {useEffect,useRef,useState} from "react";
import {motion} from "motion/react";
import {ArrowLeft,ArrowRight,RotateCcw,RotateCw,RefreshCw} from "lucide-react";
import type {createHouse} from "./house-model";

const steps=[
 ["Keep","Keep the walkway clear","The entrance opens onto the living room. Follow the path to the sofa and notice where you need to step around furniture."],
 ["Check","Check the light at your desk","The desk faces a bright window. Sit in the chair and check whether you have to squint to read the screen."],
 ["Try","Try light from the side","Turn the desk a quarter turn. The window is now on your right. Compare the screen in the same morning light."]
];
const rooms=[
 ["Bedroom","Try placing the headboard on a south or east wall.","Turn the bed from the north wall to the east wall, keeping space on both sides."],
 ["Bathroom","Keep the vent clear and let damp surfaces dry.","Slide the window open after a bath to let moist air out."],
 ["Pooja room","Consider a quiet northeast corner for the altar.","Move the altar along the north wall towards the east, keeping the prayer mat clear."],
 ["Kitchen","Leave counter space between the stove and sink.","Slide the portable cooktop left to create a separate preparation area beside the sink."],
 ["Living room","Try heavier seating along a south or west wall.","Move the sofa to the west wall to open a direct route from the entrance."],
 ["Study","Try facing east or north and check for glare.","Turn the desk towards the north wall. The window is now on your right."]
];
type Engine=ReturnType<typeof createHouse>;
type Mode="before"|"after"|"demo";

export default function HouseTour({step,setStep}:{step:number,setStep:(n:number)=>void}){
 const canvas=useRef<HTMLCanvasElement>(null);
 const back=useRef<HTMLButtonElement>(null);
 const view=useRef<HTMLDivElement>(null);
 const [engine,ready]=useState<Engine|null>(null);
 const [preview,show]=useState(-1);
 const [room,select]=useState(-1);
 const [mode,choose]=useState<Mode>("demo");
 const [angle,rotate]=useState(0);
 const [replay,restart]=useState(0);
 const [fallback,useFallback]=useState(false);
 const [reduced,setReduced]=useState(false);
 useEffect(()=>{
   const pref=window.matchMedia("(prefers-reduced-motion: reduce)");
   const sync=()=>setReduced(pref.matches);
   sync();
   pref.addEventListener("change",sync);
   return ()=>pref.removeEventListener("change",sync);
 },[]);
 const inside=room>=0;
 const currentStep=inside?0:step;

 useEffect(()=>{
   const node=canvas.current!;
   let cancelled=false,model:Engine|undefined;
   const fail=()=>{if(!cancelled){ready(null);useFallback(true)}};
   node.addEventListener('webglcontextlost',fail);
   const observer=new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting)return;
     observer.disconnect();
     import("./house-model").then(({createHouse})=>{
       if(cancelled)return;
       const gl=node.getContext("webgl2",{alpha:true,antialias:true});
       if(!gl)return fail();
       model=createHouse(node,gl);
       ready(model);
     }).catch(fail);
   },{rootMargin:"450px"});
   observer.observe(node);
   return ()=>{cancelled=true;observer.disconnect();node.removeEventListener("webglcontextlost",fail);model?.dispose()};
 },[]);

 useEffect(()=>{
   if(!engine)return;
   const demo=mode==="demo"&&inside;
   if(demo&&replay>0&&!reduced){
     engine.change(room,false,angle,currentStep,false,false);
     const id=setTimeout(()=>engine.change(room,true,angle,currentStep,false,false),1250);
     return ()=>clearTimeout(id);
   }
   engine.change(room,mode!=="before",angle,currentStep,!!reduced,demo);
 },[engine,room,mode,currentStep,reduced,angle,replay,inside]);

 function open(i:number){
   show(-1);select(i);rotate(i<0?0:i===0||i===5?-.38:.38);restart(0);choose("demo");
   if(i>=0)requestAnimationFrame(()=>{
     back.current?.focus({preventScroll:true});
     const bounds=view.current?.getBoundingClientRect();
     if(bounds&&(bounds.top<0||bounds.bottom>innerHeight)){
       view.current?.scrollIntoView({block:"center",behavior:reduced?"instant":"smooth"});
     }
   });
   else requestAnimationFrame(()=>{
     view.current?.querySelectorAll<HTMLButtonElement>(".room")[room]?.focus({preventScroll:true});
     show(-1);
   });
 }
 useEffect(()=>{
   if(!inside&&preview<0)return;
   const close=(e:KeyboardEvent)=>{
     if(e.key==="Escape"){if(inside)open(-1);else show(-1)}
   };
   window.addEventListener("keydown",close);
   return ()=>window.removeEventListener("keydown",close);
 },[room,preview,inside]);

 return <div className="diagram" ref={view} data-renderer={engine?"3d":fallback?"photo":"loading"}>
  <div className="fine">{inside?rooms[room][0]:engine?"3D home walkthrough":"Sample home walkthrough"}
    <span>{inside?"0"+(room+1)+" / 06":"0"+(step+1)+" / 03"}</span>
  </div>
  <div className="tip-controls">
   {inside?<button ref={back} onClick={()=>open(-1)}><ArrowLeft size={16}/>All rooms</button>
    :<small>Select a room for a Vaastu tip.</small>}
   <button onClick={()=>open(room===5?-1:room+1)}>
    {room===5?"Finish":inside?"Next room":"Tour rooms"} <ArrowRight size={15}/>
   </button>
  </div>
  <div className="home-view" data-step={step} data-inside={inside}>
   <canvas ref={canvas} aria-hidden="true"/>
   {!engine&&!(inside&&fallback)&&<div className="house-photo" style={{transformOrigin:inside?
     ((room%3)*50)+"% "+(room<3?0:100)+"%":"50% 50%"}}>
    <img src="/rooms-0.webp" width="1440" height="960" alt="Six-room sample home"/>
    <img className="turned" src="/rooms-1.webp" width="1440" height="960" alt=""/>
   </div>}
   {fallback&&inside&&<img className="still" src={"/examples/"+room+"-"+(mode==="before"?"before":"after")+".webp"} alt={rooms[room][0]+" layout, "+(mode==="before"?"before":"after")}/>}
   {!inside?<>
    {rooms.map(([name,tip],i)=><motion.button key={name} className="room" data-active={preview===i}
      aria-label={name} aria-describedby={"tip-"+i}
      onHoverStart={()=>show(i)} onHoverEnd={()=>show(old=>old===i?-1:old)}
      onFocus={e=>{if(e.target.matches(":focus-visible"))show(i)}} onBlur={()=>show(-1)}
      onClick={()=>open(i)}>
      <span id={"tip-"+i} hidden>{tip}</span>
    </motion.button>)}
    {preview>=0&&<div className="room-tip" key={preview} data-column={preview%3} data-row={Math.floor(preview/3)}>
     <b>{rooms[preview][0]}</b><span>{rooms[preview][1]}</span>
    </div>}
   </>:engine&&<>
    <span className="north" aria-label="North">
     <span style={{transform:"rotate("+Math.atan2(Math.sin(angle),Math.sin(.625)*Math.cos(angle))+"rad)"}}>↑</span> N
    </span>
    {[-1,1].map(side=><button className="spin" key={side} aria-label={side<0?"Rotate view left":"Rotate view right"}
     onClick={()=>{if(mode==="demo")choose("after");rotate(a=>Math.max(-.96,Math.min(.96,a+.32*side)))}}
     disabled={angle*side>=.95}>{side<0?<RotateCcw size={17}/>:<RotateCw size={17}/>}</button>)}
   </>}
  </div>
  {inside?<div className="room-example">
   {(engine||fallback)&&<div className="steps">
    <button aria-pressed={mode==="before"} onClick={()=>choose("before")}>Before</button>
    <button aria-pressed={mode==="after"||mode==="demo"} onClick={()=>choose("after")}>After</button>
    {engine&&!reduced&&<button className="replay" onClick={()=>{restart(r=>r+1);choose("demo")}}><RefreshCw size={14}/> Replay</button>}
   </div>}
   <div className="note" key={room} aria-live="polite"><b>{rooms[room][0]} · Traditional Vaastu tip</b>
    <p>{rooms[room][1]} {rooms[room][2]}</p>
    {fallback&&<small>Image comparison · 3D is unavailable on this device.</small>}
   </div>
  </div>:<>
   <div className="steps">{steps.map(([name],i)=><button key={name} onClick={()=>{show(-1);setStep(i)}} aria-pressed={step===i}>0{i+1} · {name}</button>)}</div>
   <div className="note" aria-live="polite"><b>{steps[step][1]}</b><p>{steps[step][2]}</p></div>
  </>}
 </div>
}
