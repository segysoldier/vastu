"use client";

import {useEffect, useState} from "react";
import {motion} from "motion/react";
import {ArrowUpRight, Plus} from "lucide-react";
import {Art} from "./art";
import {services} from "./content";
import "./services.css";

export default function Services({select}:{select:(s:string)=>void}){
  const [expanded,expand]=useState(-1);
  const [preview,show]=useState(-1);
  const active=preview<0?expanded:preview;

  useEffect(()=>{
    if(active<0)return;
    const dismiss=(event:KeyboardEvent)=>{
      if(event.key!=="Escape")return;
      const panel=document.querySelector(".detail");
      if(panel?.contains(document.activeElement)){
        panel.closest("article")?.querySelector("button")?.focus({preventScroll:true});
      }
      show(-1);
      expand(-1);
    };
    window.addEventListener("keydown",dismiss);
    return ()=>window.removeEventListener("keydown",dismiss);
  },[active]);

  return <section id="services" className="wrap section">
    <div className="service-intro">
      <div>
        <span className="kicker">What we do</span>
        <h2>Our <em>services</em></h2>
        <p>Choose a service to see what’s included.</p>
      </div>
      <span className="thread" aria-hidden="true"/>
      
    </div>
    <div className="gallery" onBlur={e=>{
      if(!e.currentTarget.contains(e.relatedTarget))show(-1);
    }}>
      <div className="scenes" aria-hidden="true">
        {services.map(([name],i)=><img key={name} src={"/services/"+i+".webp"}
          alt="" loading="lazy" decoding="async" width="1024" height="498"
          data-current={i===(active<0?0:active)}/>)}
      </div>
      {services.map(([name,...points],i)=>{
        const open=expanded===i;
        return <motion.article key={name} data-active={active===i} data-open={open}
          style={{"--photo":"url('/services/"+i+".webp')"} as React.CSSProperties}
          onHoverStart={()=>show(i)}
          onHoverEnd={()=>show(old=>old===i?-1:old)}
          onFocus={e=>{if(e.target.matches(":focus-visible"))show(i)}}>
          <button className="service-toggle" aria-label={name} aria-expanded={open}
            aria-controls={"service"+i} onClick={()=>{show(-1);expand(open?-1:i)}}>
            <Art i={i}/>
            <span className="service-name">{name}</span>
            <Plus className="toggle-mark" size={21}/>
            <span aria-hidden="true" className="preview-line">{points[0]}</span>
          </button>
          <div id={"service"+i} hidden={!open}>
            {open&&<div className="detail">
              {points.map((p,n)=><motion.p initial={{y:5}} animate={{y:0}}
                transition={{duration:.18,delay:.08*n}} key={p}>
                <b>{["What it is","Why explore it","What differs"][n]}</b>{p}
              </motion.p>)}
              {i===8&&<small>Availability to be confirmed.</small>}
              <a href="#contact" className="under" onClick={()=>select(name)}>
                Ask about this service <ArrowUpRight size={17}/>
              </a>
            </div>}
          </div>
        </motion.article>
      })}
    </div>
  </section>
}

