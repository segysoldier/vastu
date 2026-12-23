const rosePoints="0,-93 11,-14 0,0 -11,-14";
export function Compass({labels=false}:{labels?:boolean}){
 return <svg className="compass" x="-150" y="-150" width="300" height="300" aria-hidden="true" viewBox="-150 -150 300 300" fill="none" stroke="currentColor" strokeWidth=".45">
 {[81,98,103,119,130,133].map(r=><circle key={r} r={r}/>)}
 {Array.from({length:120},(_,i)=><path key={i} transform={'rotate('+3*i+')'} d={'M0 -130 V-'+(i%5?126:120)}/>)}
 {Array.from({length:8},(_,i)=><g key={i} transform={'rotate('+45*i+')'}>
 <path d="M0 -146V-132 M-3 -139H3 M-4 -118L0 -121L4 -118L0 -115Z" fill="currentColor"/>
 <path d="M0 -103Q5 -81 33 -80Q12 -57 0 -25Q-12 -57 -33 -80Q-5 -81 0 -103Z"/>
 <g transform={i%2?"scale(.72)":"scale(1)"}><polygon points={rosePoints}/><path d="M0 -93L11 -14L0 0Z" fill="currentColor"/></g>
 {labels&&<text y="-107" transform={'rotate('+(-45*i)+' 0 -110)'} fontSize="10" fill="currentColor" stroke="none" textAnchor="middle">{["N","NE","E","SE","S","SW","W","NW"][i]}</text>}
 </g>)}
 <circle r="11" fill="currentColor"/><circle r="7" stroke="#fff7df"/>
 </svg>
}

export function Branch(){
 return <svg aria-hidden="true" viewBox="0 0 170 295" className="branch" fill="none" stroke="currentColor" strokeWidth=".9">
 <path d="M150 297Q36 167 70 30"/>
 {[[66,83,-26],[64,123,29],[69,160,-53],[79,195,32],[95,221,-64],[118,256,16],[142,287,-71]].map(([x,y,a],i)=>
 <g key={i} transform={'translate('+x+' '+y+') rotate('+a+')'}>
 <path d="M0 0Q-34 -29 0 -82Q28 -22 0 0ZM0 0Q-6 -49 0 -82" fill="currentColor" fillOpacity=".08"/>
 {[15,24,33,42,51,60].map((n,j)=><path key={j} d={'M-3 -'+n+'l'+(j>3?9:13)+' -12M-3 -'+n+'l'+(j>3?-6:-10)+' -11'}/>)}
 </g>)}
 </svg>
}

// Small editorial illustrations, one object per service.
export function Art({i}:{i:number}){
 const gold="#bb8343",ink="#28554c",paper="#fff8e9";
 const star=<path d="M0 -13Q2 -2 11 0Q2 2 0 13Q-2 2 -11 0Q-2 -2 0 -13Z" fill={gold} stroke="none"/>;
 return <svg viewBox="-55 -45 110 90" aria-hidden="true" className="art" stroke={ink} strokeWidth="1.7" fill={paper} strokeLinejoin="round">
 <circle r="36" fill={i%2?"#f2ddc7":"#dce7db"} stroke="none"/>
 {[
 <g key="plan"><path d="M-32 -21H22V24H-32Z M-10 -21V2H10M-10 24V13"/><circle cx="19" cy="12" r="20"/><path d="M28 -4L23 16L10 28L15 8Z" fill={gold}/></g>,
 <g key="sofa"><path d="M-27 13V-6Q-27 -16 -17 -16H14Q23 -16 23 -6V13Z"/><path d="M-22 23V28M18 23V28M-20 8H16V-1H27V22H-31V-1H-20Z" fill="#9ab9a7"/><path d="M32 20V-20M20 -14H43L37 -28H26Z" fill={gold}/></g>,
 <g key="zodiac"><circle r="35"/><circle r="21" stroke={gold}/>{Array.from("♈♉♊♋♌♍♎♏♐♑♒♓").map((v,j)=><text key={v} transform={'rotate('+j*30+')'} y="-24" textAnchor="middle" fontSize="11" stroke="none" fill={ink}>{v}</text>)}{star}</g>,
 <g key="num" fill={ink} fontSize="23" fontFamily="Georgia" textAnchor="middle" stroke="none">{[4,9,2,3,5,7,8,1,6].map((n,j)=><text key={n} x={j%3*22-22} y={Math.floor(j/3)*23-15} fill={n===5?gold:ink}>{n}</text>)}</g>,
 <g key="watch" transform="rotate(25)"><rect x="-12" y="-41" width="24" height="82" rx="4" fill={ink}/><circle r="25" stroke={gold} strokeWidth="4"/><path d="M-12 -9L0 0L14 -12M0 -21V-15M0 21V15M21 0H15M-21 0H-15" fill="none"/></g>,
 <g key="phone" transform="rotate(-12)"><rect x="-20" y="-35" width="40" height="70" rx="6"/><path d="M-7 -29H7M-6 30H6"/>{Array.from({length:9},(_,j)=><circle key={j} cx={j%3*11-11} cy={Math.floor(j/3)*11-4} r="3" fill={gold} stroke="none"/>)}<text x="-15" y="-13" fontSize="11" stroke="none" fill={ink}>+91…</text></g>,
 <g key="cards">{[-24,0,22].map(a=><g key={a} transform={'rotate('+a+' 0 34)'}><rect x="-18" y="-29" width="36" height="58" rx="3"/><rect x="-14" y="-25" width="28" height="50" fill={ink} stroke={gold}/>{star}</g>)}</g>,
 <g key="words"><path d="M0 -18Q-16 -26 -37 -20V23Q-17 17 0 25Q17 17 37 23V-20Q18 -26 0 -18V25"/>{[0,7,14].map(x=><path key={x} d="M-30 -10L-7 -8M7 -8L30 -10" transform={'translate(0 '+x+')'} stroke={gold}/>)}</g>,
 <g key="wings">{[-1,1].map(n=><path key={n} transform={'scale('+n+' 1)'} d="M4 26Q0 -4 17 -9Q30 -13 39 -26Q42 -8 25 -1Q35 -6 38 -8Q37 6 19 10Q27 10 31 9Q27 21 4 26Z"/>)}
 <ellipse cy="-20" rx="13" ry="5" stroke={gold}/></g>
 ][i]}
 </svg>
}



