"use client";
import {useState,useRef,useEffect, type FormEvent} from "react";
import {motion,MotionConfig,useReducedMotion} from "motion/react";
import {ArrowUpRight,ArrowLeft,ArrowRight,ArrowDown,Menu,X,Phone,MessageCircle,MapPin,Check,Sun,Heart,House,Users,Coins,BookOpen,Baby,Flower2,HelpCircle,Video,Store} from "lucide-react";
import Webinar from './webinar';
import Media from './media';
import Services from './services';
import HouseTour from './house-tour';
import {Compass,Branch} from "./art";
import {services,areas,stages,reviews,phone,chatLink,routes} from "./content";

type Variant="founders"|"visit"|"explore";
const links=[["services","Services"],["areas","Your questions"],["story","Our story"],["media","Media"],["reviews","Reviews"],["webinar","Webinar"]];
const people="Dr. Niisshu Jain & Acharya Punit J Jain";
function Header(){
 const [open,set]=useState(false);
 return <header onKeyDown={e=>{if(e.key==="Escape")set(false)}}><div className="wrap navbar">
 <a href="#main" className="brand" onClick={()=>set(false)}><img src="/logo.webp" width="92" height="73" alt="Vaastu For Happy Life"/></a>
 <nav className={open?"open":""} id="navigation">{links.map(([id,text])=><a key={id} href={"#"+id} onClick={()=>set(false)}>{text}</a>)}</nav>
 <a className="call" href={"tel:"+phone.replaceAll(" ","")}><Phone size={17}/>{phone}</a>
 <button className="menu" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} aria-controls="navigation" onClick={()=>set(!open)}>{open?<X/>:<Menu/>}</button>
 </div></header>
}
function Actions({topic="",onRequest}:{topic?:string,onRequest?:()=>void}){return <>
 <div className="actions"><a href="#contact" onClick={onRequest} className="btn"><Phone size={17}/>Book a free call</a><a href={chatLink(topic)} target="_blank" rel="noreferrer" className="btn outline"><MessageCircle size={19}/>WhatsApp</a></div>
 <div className="hero-links">
  <a href="#webinar" className="under"><Video size={18}/>Upcoming webinar</a>
  <a href="#services" className="under"><ArrowDown size={16}/>All nine services</a>
 </div>
</>}
function Portrait(){return <div className="portrait">
 <Compass/><Branch/>
 <div className="arch"><img fetchPriority="high" src="/founders.webp" width="428" height="527" alt={people}/></div>
 <div className="seal"><Sun size={20}/><strong>20+</strong>years of<br/>experience</div>
 </div>}
type Interest={interest:string,select:(s:string)=>void};
function FounderHero({interest,select}:Interest){
 const current=areas.find(([area])=>area===interest);
 return <section className="hero cream"><div className="wrap split">
 <div><span className="kicker">Vaastu For Happy Life · Delhi · Since 2004</span>
 <h1>What’s on<br/><em>your mind?</em></h1>
 <p className="names">{people}</p>
 <div className="quick-topics" role="group" aria-label="Choose a topic for your call">
  {areas.slice(0,3).map(([area])=><button key={area} aria-pressed={interest===area} onClick={()=>select(interest===area?"":area)}>{area}</button>)}
  <a href="#areas">More <ArrowDown size={15}/></a>
 </div>
 <div aria-live="polite" className="call-preview">
  {current?<div key={interest}><strong>{current[1]}</strong> {current[2]}</div>:
   <div>Choosing a flat or rethinking a room you love? On a free one-to-one call, we’ll discuss what works for you and where Vaastu could help.</div>}
 </div>
 <Actions topic={interest}/></div>
 <Portrait/></div></section>}
function Reviews(){
 const [index,set]=useState(0);
 const reduced=useReducedMotion();
 const [name,quote]=reviews[index];
 return <section id="reviews" className="dark"><div className="wrap review">
 <div><span className="kicker">Client voices</span><h2>What our clients say</h2></div>
 <div aria-live="polite"><motion.blockquote key={index} initial={false} animate={{opacity:reduced?1:[.65,1]}} transition={{duration:.18}}>“{quote}”<cite>{name} <small>· Review excerpt</small></cite></motion.blockquote></div>
 <div className="arrows"><button aria-label="Previous review" onClick={()=>set((index+reviews.length-1)%reviews.length)}><ArrowLeft/></button><span>0{index+1} / 04</span><button aria-label="Next review" onClick={()=>set((index+1)%reviews.length)}><ArrowRight/></button></div>
 </div></section>
}
function Walkthrough({first=false,select}:{first?:boolean,select:(s:string)=>void}){
 const [step,set]=useState(0);
 const box=useRef<HTMLElement>(null);
 useEffect(()=>{
  const update=()=>{
   const el=box.current;if(!el)return;
   const {top,height}=el.getBoundingClientRect();
   const progress=(Math.min(innerHeight*.55,height*.45)-top)/height;
   set(progress<.57?0:progress<.78?1:2);
  };
  window.addEventListener("scroll",update,{passive:true});
  return ()=>window.removeEventListener("scroll",update);
 },[]);
 const title=first?<>Vaastu for homes<br/><em>and businesses.</em></>:<>See your space<br/><em>with fresh eyes.</em></>;
 return <section id="plan" ref={box} className={"walk cream "+(first?"first":"")}><div className="wrap split">
 <div><span className="kicker">{first?"Delhi · Vaastu since 2004":"Inside a Vaastu visit"}</span>
 {first?<h1>{title}</h1>:<h2>{title}</h2>}
 <p>{first?people+" help you see what already works in your home or office and explain each suggested change.":"A visit starts with the way you use a space. Try this example to see how a suggestion takes shape."}</p>
 {first&&<Actions topic="Scientific Vaastu" onRequest={()=>select("Scientific Vaastu")}/>}
 {!first&&<a href="#contact" className="under" onClick={()=>select("Scientific Vaastu")}>Discuss your space <ArrowUpRight size={18}/></a>}</div>
 <HouseTour step={step} setStep={set}/></div></section>
}
const icons=[House,Store,Users,Heart,Coins,BookOpen,Baby,Flower2,HelpCircle];
function Areas({first=false,interest,select}:Interest & {first?:boolean}){
 const index=Math.max(0,areas.findIndex(([area])=>area===interest));
 return <section id="areas" className={"areas dark "+(first?"first":"")}><Compass/><div className="wrap split">
 <div><span className="kicker">{first?"Vaastu For Happy Life · Since 2004":"Find your starting point"}</span>
 {first?<h1>What’s on<br/><em>your mind?</em></h1>:<h2>Where could you<br/><em>use a little help?</em></h2>}
 <p>{first?people+" offer Vaastu and personal guidance in Delhi. Start with one decision you’re facing.":"You don’t need to know which service to ask for. Pick a topic to see how we’d start your first call."}</p>
 {first?<Actions topic={areas[index][0]} onRequest={()=>select(areas[index][0])}/>:<a href="#method" className="under">How a visit works <ArrowDown size={17}/></a>}</div>
 <div className="choices">
 <div className="topics">{areas.map(([area],i)=>{const Icon=icons[i];return <button key={area} onClick={()=>select(area)} aria-pressed={i===index}><Icon size={20}/>{area}</button>})}</div>
 <div className="prompt" aria-live="polite"><small>Are you facing this?</small><p>{areas[index][1]}</p>
 <div className="reply">{areas[index][2]}</div>
 <a href="#contact" className="under" onClick={()=>select(areas[index][0])}>Talk this through on a free call <ArrowUpRight size={17}/></a></div>
 </div></div></section>
}
function Method(){return <section id="method" className="method"><div className="wrap section"><span className="kicker">How we work</span><h2>Why <em>work with us?</em></h2>
 <p>You'll hear the reasoning behind a suggestion, so you can decide what suits your space and your routine.</p>
 <ol>{stages.map(([name,desc],i)=><li key={name}><span>0{i+1}</span><h3>{name}</h3>{desc}</li>)}</ol>
 <small>Proposed visit process · Steps to be confirmed by the team.</small>
 </div></section>}
function Story(){return <section id="story" className="wrap section split">
 <div className="photos"><img src="/founders.webp" loading="lazy" width="428" height="527" alt={people}/><img src="/recognition.webp" loading="lazy" width="540" height="765" alt="Framed awards and certificates from the practice profile"/></div>
 <div><span className="kicker">Our story · Delhi</span><h2>Two people.<br/><em>One practice.</em></h2>
 <p>Dr. Niisshu Jain’s interest in spiritual learning began in childhood. Acharya Punit J Jain started in the paper trade at 17. He credits Niisshu with introducing him to the traditions they now study together.</p>
 <p>Since 2004, they’ve brought that shared interest to homes, workplaces and personal consultations through Vaastu For Happy Life.</p>
 <h3>Recognition</h3><p>The couple’s profile lists the Vaastu Bhushan Award and the 2017 NDT Hall of Fame Award.</p>
 <small>Award titles and photo permissions pending confirmation.</small></div></section>}

function Contact({interest,select}:Interest){
 const [draft,setDraft]=useState("");
 const area=areas.find(([topic])=>topic===interest);
 useEffect(()=>{setDraft("")},[interest]);
 function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  const form=e.currentTarget;
  const tel=form.elements.namedItem("phone") as HTMLInputElement;
  const name=form.elements.namedItem("name") as HTMLInputElement;
  const digits=tel.value.replace(/\D/g,"");
  name.setCustomValidity(name.value.trim()?"":"Enter your name.");
  tel.setCustomValidity(/^\+?[\d ()-]+$/.test(tel.value)&&digits.length>=10&&digits.length<=15?"":"Enter a phone number with 10 to 15 digits.");
  if(form.reportValidity())setDraft(chatLink(interest,String(new FormData(form).get("time"))));
 }
 return <>
 <section className="dark contact" id="contact"><div className="wrap section split">
 <div><span className="kicker">Your first call · One-to-one</span><h2>Let’s talk<br/><em>about you.</em></h2>
 <p aria-live="polite">{area?area[2]:interest==="Webinar"?"Ask the team about the next webinar, the topics it covers and how to join.":interest&&interest!=="Not sure"?"Curious about "+interest+"? Tell us what you’re deciding. We’ll explain how the consultation works and what to bring.":"Bring one question to your free first call. We’ll listen, talk through your options and explain what a consultation would involve."}</p>
 <a href={chatLink(interest)} target="_blank" rel="noreferrer"><MessageCircle/>WhatsApp us <ArrowUpRight size={17}/></a>
 <a href={"tel:"+phone.replaceAll(" ","")}><Phone/>{phone}</a>
 <address><MapPin/>26, Top Floor, West Mukherjee Nagar, Delhi</address>
 <small>Call and WhatsApp number pending confirmation.</small></div>
 <form onSubmit={submit} onInput={e=>{setDraft("");const target=e.target;if(target instanceof HTMLInputElement)target.setCustomValidity("")}}>
 <h3>Request a free call</h3><p>Choose a convenient time for the team to call you.</p><small>Demo form · No details are sent or saved.</small>
 <label>Your name<input required name="name" autoComplete="name" maxLength={90}/></label>
 <label>Phone number<input required type="tel" name="phone" maxLength={23} autoComplete="tel"/></label>
 <label>Area of interest<select required value={interest} onChange={e=>select(e.target.value)} name="interest">
 <option value="">Select an area</option>{[...areas,...services,["Webinar"],["Not sure"]].map(([name])=><option key={name}>{name}</option>)}</select></label>
 <label>Preferred call time (IST)<select required name="time" defaultValue=""><option value="">Select a time</option><option>Morning</option><option>Afternoon</option><option>Evening</option><option>Any time</option></select></label>
 <button className="btn">Request my free call <ArrowRight size={18}/></button>
 <div role="status">{draft&&<><Check/>Demo only. Nothing was sent and no call was booked.</>}</div>
 {draft&&<><a className="draft-link" href={draft} target="_blank" rel="noreferrer">Review request in WhatsApp <ArrowUpRight size={16}/></a>
 <small>Review the topic and time before sending. Your name and phone number from this form stay out of the draft.</small></>}
 </form></div></section></>
}
export default function Practice({variant}:{variant:Variant}){
 const [interest,select]=useState("");
 const f=variant==="founders",v=variant==="visit";
 return <MotionConfig reducedMotion="user"><a href="#main" className="skip">Skip to content</a><Header/>
 <main id="main" className={variant}>
 {f?<FounderHero interest={interest} select={select}/>:v?<Walkthrough first select={select}/>:<Areas first interest={interest} select={select}/>}
 {f&&<Reviews/>}
 {v&&<Method/>}
 <Services select={select}/>
 {!v&&<Walkthrough select={select}/>}
 {(f||v)&&<Areas interest={interest} select={select}/>}
 {!v&&<Method/>}
 <Story/>
 <Media/>
 {!f&&<Reviews/>}
 <Webinar select={select}/><Contact interest={interest} select={select}/>
 </main><footer className="wrap"><small>Local prototype · Compare versions</small>{routes.map(([href,title])=><a key={href} href={href}>{title}</a>)}<a href="#main">Back to top ↑</a></footer></MotionConfig>
}




