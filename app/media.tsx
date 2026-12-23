"use client";

import {useRef,useState} from "react";
import {ArrowLeft,ArrowRight,ArrowUpRight,Expand,Images,Play,X} from "lucide-react";
import media from "./media.json";
import "./media.css";
const {photos,videos,channel}=media;

function VideoLink({video}:{video:typeof videos[number]}){
 const {id,title,duration,group,date}=video;
 return <a className="recording" href={"https://www.youtube.com/watch?v="+id} target="_blank" rel="noreferrer">
  <span className="still"><img src={"/media/"+id+".webp"} alt="" width="416" height="234" loading="lazy"/><Play fill="currentColor" size={34}/></span>
  <span><small>{group} · {date.slice(0,4)}</small><b>{title}</b><span className="runtime">{duration} · Watch on YouTube</span></span>
  <ArrowUpRight size={18}/>
 </a>
}

export default function Media(){
 const album=useRef<HTMLDialogElement>(null);
 const library=useRef<HTMLDialogElement>(null);
 const [index,setIndex]=useState(0);
 const [filter,setFilter]=useState("All");
 const photo=photos[index];
 function show(i:number){setIndex(i);album.current?.showModal()}
 function move(direction:number){setIndex(i=>(i+direction+photos.length)%photos.length)}
 return <section id="media" aria-label="Media gallery">
  <div className="wrap section media-columns">
   <div>
    <span className="kicker">From our photo album</span>
    <h2>Celebrity <em>meetings</em></h2>
    <div className="album-grid">
     {photos.slice(0,4).map(({id,caption},i)=>
      <button key={id} onClick={()=>show(i)} aria-haspopup="dialog" aria-label={"Enlarge photo "+(i+1)+". "+caption}>
       <img src={"/media/"+id+".webp"} alt={caption} loading="lazy" width="800" height="800"/>
       <Expand size={18}/>
      </button>)}
    </div>
    <button className="under" aria-haspopup="dialog" onClick={()=>show(0)}><Images size={18}/>View all {photos.length} photos <ArrowRight size={16}/></button>
   </div>
   <div id="videos">
    <span className="kicker">Vaastu For Happy Life</span>
    <h2>Watch on <em>YouTube</em></h2>
    <div className="featured-clips">{videos.slice(0,3).map(v=><VideoLink key={v.id} video={v}/>)}</div>
    <div className="media-more">
     <button className="under" aria-haspopup="dialog" onClick={()=>{setFilter("All");library.current?.showModal();if(library.current)library.current.scrollTop=0}}>Browse all {videos.length} videos <ArrowRight size={16}/></button>
     <a className="under" href={channel} target="_blank" rel="noreferrer">Visit channel <ArrowUpRight size={16}/></a>
    </div>
   </div>
  </div>
  <dialog ref={album} className="album-modal" aria-label="Celebrity meetings" onKeyDown={e=>{
    if(e.key==="ArrowLeft")move(-1);
    if(e.key==="ArrowRight")move(1);
  }}>
   <div className="modal-bar"><span>Photo {index+1} of {photos.length}</span><button aria-label="Close photos" onClick={()=>album.current?.close()}><X/></button></div>
   <img key={photo.id} src={"/media/"+photo.id+".webp"} width="800" height="800" alt={photo.caption}/>
   <div className="modal-bar">
    <button aria-label="Previous photo" onClick={()=>move(-1)}><ArrowLeft/></button>
    <span aria-live="polite">{photo.caption}</span>
    <button aria-label="Next photo" onClick={()=>move(1)}><ArrowRight/></button>
   </div>
  </dialog>
  <dialog ref={library} className="video-modal" aria-label="YouTube library">
   <div className="modal-bar"><h3>YouTube library</h3><button aria-label="Close videos" onClick={()=>library.current?.close()}><X/></button></div>
   <div className="media-filters">{["All","Our practice","Guidance","Client voices"].map(s=>
    <button key={s} aria-pressed={s===filter} onClick={()=>setFilter(s)}>{s}</button>)}</div>
   {videos.filter(v=>filter==="All"||filter===v.group).map(v=><VideoLink key={v.id} video={v}/>)}
  </dialog>
 </section>
}
