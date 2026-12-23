import {useState} from "react";
import {ArrowUpRight, ChevronDown, Video} from "lucide-react";
import "./walkthrough.css";

const lessons=[
 ["Start at the front door","Open your door fully and walk to your usual seat. If a bag or shoe rack makes you turn sideways, try moving just that item."],
 ["Look at the light on your desk","Sit where you work and switch off the screen. If you see the window reflected in it, try turning your desk so daylight comes from the side."],
 ["Compare one change at a time","Take a photo before moving anything. Use the new arrangement for a day, then compare how it feels to walk, work and sit in the room."]
];

export default function Webinar({select}:{select:(topic:string)=>void}){
 const [lesson,setLesson]=useState(0);
 return <section id="webinar">
  <div className="wrap section split">
   <div className="poster">
    <span><Video size={19}/> Upcoming webinar</span>
    <h2>Vaastu at home<br/><em>Room by room</em></h2>
    <div className="presenters">
      <img src="/founders.webp" width="62" height="62" loading="lazy" alt=""/>
      <div>Dr. Niisshu Jain<br/>Acharya Punit J Jain</div>
    </div>
   </div>
   <div className="agenda">
    <span className="kicker">Session preview</span>
    <h3>Three things to try at home</h3>
    <p>Preview a few ideas from the proposed recorded walkthrough. A live Q&amp;A would follow the screening.</p>
    <ol>{lessons.map(([name,tip],i)=><li key={name}>
      <button aria-expanded={lesson===i} aria-controls={"lesson-"+i} onClick={()=>setLesson(i)}>
        <span>0{i+1}</span>{name}<ChevronDown size={18}/>
      </button>
      <p id={"lesson-"+i} hidden={lesson!==i}>{tip}</p>
    </li>)}</ol>
    <a className="btn" href="#contact" onClick={()=>select("Webinar")}>Ask about the webinar <ArrowUpRight size={18}/></a>
    <small>Date and time to be confirmed. Registration isn’t open.</small>
   </div>
  </div>
 </section>
}

