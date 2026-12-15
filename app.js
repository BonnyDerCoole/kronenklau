(()=>{function ee(e){return e==="Krone"?"eine Krone":`ein ${e}`}function Te(e){return e==="Krone"?"keine Krone":`kein ${e}`}function Ae(e){return e.isHuman?"dir":e.name}function Ge(e){return e.isHuman?"dich":e.name}function De(e){return e.isHuman?"Du beginnst das Spiel.":`${e.name} beginnt das Spiel.`}function Ie(e,t){return e.isHuman?`Du legst eine Karte verdeckt ab und sagst: \u201E${t}\u201C.`:`${e.name} legt eine Karte verdeckt ab und sagt: \u201E${t}\u201C.`}function Ee(e,t){return e.isHuman?`Du zweifelst ${Ge(t)} an!`:`${e.name} zweifelt ${Ge(t)} an!`}function pe(e,t,n,i=""){return e.isHuman?`Du zahlst ${Ae(t)} ${n} Gold${i}.`:`${e.name} zahlt ${Ae(t)} ${n} Gold${i}.`}function He(e,t){let{challengerId:n,claimantId:i,claim:r,actual:l,truthful:s,costPaid:c}=t,o=e.players[n],d=e.players[i],p=[];return s?(p.push(d.isHuman?`Du sagtest die Wahrheit: Es war ${ee(l)}.`:`${d.name} sagte die Wahrheit: Es war ${ee(l)}.`),p.push(pe(o,d,c,c===3?" statt 2":"")),r==="Dieb"?p.push(`Dieb-Effekt: ${pe(o,d,1," extra")}`):r==="W\xE4chter"?p.push("W\xE4chter-Effekt: Der Zweifel kostet 3 Gold statt 2."):r==="H\xE4ndler"?p.push(d.isHuman?"H\xE4ndler-Effekt: Du nimmst 1 Gold von der Bank.":`H\xE4ndler-Effekt: ${d.name} nimmt 1 Gold von der Bank.`):r==="Krone"&&p.push(d.isHuman?"Kronen-Effekt: Du nimmst 2 Gold von der Bank und legst die Krone offen ab. Sie z\xE4hlt 3 Gold.":`Kronen-Effekt: ${d.name} nimmt 2 Gold von der Bank und legt die Krone offen ab. Sie z\xE4hlt 3 Gold.`)):(p.push(d.isHuman?`Du wurdest erwischt: Es war ${ee(l)}, ${Te(r)}.`:`${d.name} log: Es war ${ee(l)}, ${Te(r)}.`),p.push(pe(d,o,2)),p.push("Kein Effekt \u2013 alle Karten der Mitte kommen beiseite.")),{verdict:s?"Wahrheit!":"Gelogen!",lines:p}}function Ke(e,t){let n=t===1?"1 neue Karte":`${t} neue Karten`;return e.isHuman?`Du hattest keine Karte mehr und ziehst ${n}.`:`${e.name} hatte keine Karte mehr und zieht ${n}.`}function ze(e){return e.isHuman?"Der Nachziehstapel ist leer und du hast keine Karten mehr.":`Der Nachziehstapel ist leer und ${e.name} hat keine Karten mehr.`}function Oe(){return"Der Nachziehstapel ist leer \u2013 der Ablagestapel wird gemischt und zum neuen Nachziehstapel."}function Re(e){return e.isHuman?"Du beginnst die n\xE4chste Runde.":`${e.name} beginnt die n\xE4chste Runde.`}function yt(e){return e.length<=1?e.join(""):e.length===2?`${e[0]} und ${e[1]}`:`${e.slice(0,-1).join(", ")} und ${e[e.length-1]}`}function Ne(e,t){let n=t.winnerIds.map(l=>e.players[l]),i=t.ranking[0].total,r=n.map(l=>l.isHuman?"Du":l.name);return t.tie?r.length===2?`Spielende! Gleichstand: ${r[0]} und ${r[1]} teilen sich den Sieg mit ${i} Gold.`:`Spielende! Gleichstand: ${yt(r)} teilen sich den Sieg mit ${i} Gold.`:n[0].isHuman?`Spielende! Du gewinnst mit ${i} Gold.`:`Spielende! ${n[0].name} gewinnt mit ${i} Gold.`}var M=Object.freeze(["Dieb","W\xE4chter","H\xE4ndler","Krone"]),he=Object.freeze({Dieb:6,W\u00E4chter:6,H\u00E4ndler:6,Krone:4});var fe=6,Be=2,L=5,V=3,Ze=2,bt=Object.freeze({Dieb:Object.freeze({cost:2,extra:1,bank:0,crown:!1}),W\u00E4chter:Object.freeze({cost:3,extra:0,bank:0,crown:!1}),H\u00E4ndler:Object.freeze({cost:2,extra:0,bank:1,crown:!1}),Krone:Object.freeze({cost:2,extra:0,bank:2,crown:!0})}),$=class extends Error{constructor(t,n){super(n||t),this.name="RuleError",this.code=t}};function We(e,t=Math.random){for(let n=e.length-1;n>0;n--){let i=Math.floor(t()*(n+1));[e[n],e[i]]=[e[i],e[n]]}return e}function A(e,t,n,i={}){e.log.push({round:e.round,kind:t,text:n,...i})}function je(e={}){let{players:t,rng:n=Math.random}=e;if(!Array.isArray(t)||t.length<2||t.length>5)throw new $("players","Es werden 2 bis 5 Spieler ben\xF6tigt.");let i={version:1,players:t.map((r,l)=>{var c;let s=String((c=r.name)!=null?c:"").trim().slice(0,16)||`Spieler ${l+1}`;return{id:l,name:s,isHuman:!!r.isHuman,characterId:r.characterId||null,difficulty:r.difficulty||"mittel",gold:fe,hand:[],crowns:0}}),deck:[],discard:[],center:[],keptCrowns:[],turn:0,phase:"playing",round:1,reveals:[],reveal:null,log:[],nextCardId:0,result:null};for(let r of M)for(let l=0;l<he[r];l++)i.deck.push({id:`k${++i.nextCardId}`,type:r});We(i.deck,n);for(let r of i.players)for(let l=0;l<Be;l++)r.hand.push(i.deck.pop());return A(i,"info",De(i.players[0])),i}function te(e,t){return e.phase==="playing"&&e.turn===t&&e.center.length>0}function ne(e,t){return e.phase==="playing"&&e.turn===t&&e.center.length<L&&e.players[t].hand.length>0}function vt(e,t,n){let i=0;for(;i<n&&e.deck.length>0;)t.hand.push(e.deck.pop()),i++;return{drawn:i}}function ie(e,t,n,i,r=Math.random){if(e.phase!=="playing")throw new $("not-playing","Das Spiel l\xE4uft gerade nicht.");if(!Number.isInteger(t)||!e.players[t])throw new $("bad-player","Unbekannter Spieler.");if(e.turn!==t)throw new $("out-of-turn","Dieser Spieler ist nicht am Zug.");if(!M.includes(i))throw new $("bad-claim","Unbekannte Ansage.");if(e.center.length>=L)throw new $("must-challenge","Es liegen 5 Karten in der Mitte \u2013 es muss gezweifelt werden.");let l=e.players[t],s=l.hand.findIndex(o=>o.id===n);if(s===-1)throw new $("card-not-in-hand","Die Karte ist nicht auf der Hand.");let[c]=l.hand.splice(s,1);if(e.center.push({playerId:t,card:c,claim:i}),A(e,"play",Ie(l,i),{playerId:t,claim:i}),l.hand.length===0)if(e.deck.length===0)A(e,"draw",ze(l),{playerId:t});else{let{drawn:o}=vt(e,l,Be);A(e,"draw",Ke(l,o),{playerId:t})}return kt(e)||(e.turn=(t+1)%e.players.length),e}function ae(e,t){if(e.phase!=="playing")throw new $("not-playing","Das Spiel l\xE4uft gerade nicht.");if(!Number.isInteger(t)||!e.players[t])throw new $("bad-player","Unbekannter Spieler.");if(e.turn!==t)throw new $("out-of-turn","Dieser Spieler ist nicht am Zug.");if(e.center.length===0)throw new $("nothing-to-challenge","Es liegt keine Karte in der Mitte.");let n=e.players[t],i=e.center[e.center.length-1],r=i.playerId,l=e.players[r];if(r===t)throw new $("self-challenge","Du kannst dich nicht selbst anzweifeln.");let s=i.card.type,c=i.claim,o=s===c,d=bt[c],p=[],u=(T,X,mt)=>{if(X===0)return;e.players[T].gold+=X;let Ce=p.find(gt=>gt.playerId===T);Ce?Ce.delta+=X:p.push({playerId:T,delta:X,reason:mt})},f=0,k=0,w=!1;o?(f=d.cost,u(n.id,-f,"zweifel"),u(l.id,f,"zweifel"),d.extra&&(u(n.id,-d.extra,"dieb"),u(l.id,d.extra,"dieb")),d.bank&&(u(l.id,d.bank,c.toLowerCase()),k=d.bank),d.crown&&(l.crowns+=1,w=!0)):(u(l.id,-Ze,"zweifel"),u(n.id,Ze,"zweifel"));let ue=o?n.id:r,b=e.center.map(T=>({playerId:T.playerId,claim:T.claim,actual:T.card.type})),C={challengerId:t,claimantId:r,claim:c,actual:s,truthful:o,forced:e.center.length>=L,centerCount:e.center.length,costPaid:f,bankGain:k,crownKept:w,keptCardId:w?i.card.id:null,changes:p,entries:b,nextStarterId:ue},K=He(e,C);return C.verdict=K.verdict,C.lines=K.lines,e.reveals.push({round:e.round,entries:b,challengerId:t,claimantId:r,claim:c,actual:s,truthful:o,keptCrown:w}),e.reveal=C,e.phase="reveal",A(e,"challenge",Ee(n,l),{playerId:t,claimantId:r}),A(e,"reveal",K.lines.join(" "),{truthful:o,playerId:r,verdict:K.verdict}),C}function Ve(e,t=Math.random){if(e.phase!=="reveal"||!e.reveal)throw new $("no-reveal","Es gibt nichts aufzudecken.");let n=e.reveal;for(let i of e.center)i.card.id===n.keptCardId?e.keptCrowns.push(i.card):e.discard.push(i.card);return e.center=[],e.reveal=null,e.phase==="over"?(e.result=Pe(e),e):(e.turn=n.nextStarterId,e.round+=1,e.phase="playing",e.deck.length===0&&e.discard.length>0&&(e.deck=e.discard,e.discard=[],We(e.deck,t),A(e,"info",Oe())),A(e,"info",Re(e.players[e.turn]),{playerId:e.turn}),e)}function kt(e){return e.deck.length===0&&e.players.some(t=>t.hand.length===0)?(wt(e),!0):!1}function Pe(e){let t=e.players.map(l=>({playerId:l.id,name:l.name,isHuman:l.isHuman,gold:l.gold,crowns:l.crowns,crownGold:l.crowns*V,total:l.gold+l.crowns*V}));t.sort((l,s)=>s.total-l.total||l.playerId-s.playerId);let n=0,i=null;t.forEach((l,s)=>{l.total!==i&&(n=s+1,i=l.total),l.rank=n});let r=t.filter(l=>l.rank===1).map(l=>l.playerId);return{ranking:t,winnerIds:r,tie:r.length>1}}function wt(e){let t=Pe(e);return e.result=t,e.phase="over",e.reveal=null,A(e,"end",Ne(e,t),{winnerIds:t.winnerIds}),t}var G=[{id:"lena",name:"Lena",title:"Die Vorsichtige",desc:"Spielt selten falsch und zweifelt nur bei klaren L\xFCgen.",bluff:.12,suspicion:.85,margin:.02},{id:"bruno",name:"Bruno",title:"Der Draufg\xE4nger",desc:"Blufft gern und zweifelt schnell.",bluff:.6,suspicion:1.2,margin:.08},{id:"greta",name:"Greta",title:"Die Berechnende",desc:"Rechnet mit Wahrscheinlichkeiten und bleibt gelassen.",bluff:.3,suspicion:1,margin:.06},{id:"viktor",name:"Viktor",title:"Der Listige",desc:"Blufft besonders gern mit Kronen und H\xE4ndlern.",bluff:.5,suspicion:.95,margin:.07,boldClaims:["Krone","H\xE4ndler"]},{id:"mira",name:"Mira",title:"Die Misstrauische",desc:"Glaubt fast niemandem und zweifelt oft.",bluff:.2,suspicion:1.45,margin:.16},{id:"otto",name:"Otto",title:"Der Gelassene",desc:"Spielt ausgewogen und beobachtet genau.",bluff:.35,suspicion:1,margin:.07}];function _(e){return G.find(t=>t.id===e)||null}var q={leicht:{label:"Leicht",desc:"Spielt locker, blufft offensichtlich und zweifelt selten gezielt."},mittel:{label:"Mittel",desc:"Merkt sich Ansagen und entscheidet mit Wahrscheinlichkeiten."},schwer:{label:"Schwer",desc:"Blufft geschickt, durchschaut Muster und kalkuliert Risiken."}},$t={Dieb:1,W\u00E4chter:1,H\u00E4ndler:1,Krone:5},_e={Dieb:3,W\u00E4chter:3,H\u00E4ndler:3,Krone:7},xt={Dieb:0,W\u00E4chter:0,H\u00E4ndler:1,Krone:2},Mt={Dieb:.22,W\u00E4chter:.18,H\u00E4ndler:.28,Krone:.32},Lt={Dieb:.03,W\u00E4chter:.03,H\u00E4ndler:-.02,Krone:-.07},P={leicht:{mode:"easy"},mittel:{mode:"ev",historyK:4.5,repK:3.5,marginBonus:.07,noise:.1,noiseQ:.14,temp:.45,truthBonus:.05,caughtPenalty:.1},schwer:{mode:"ev",historyK:1.5,repK:1.8,marginBonus:.03,noise:.025,noiseQ:.04,temp:.2,truthBonus:.12,caughtPenalty:.28}};function z(e,t,n){return Math.max(t,Math.min(n,e))}function me(){return{Dieb:0,W\u00E4chter:0,H\u00E4ndler:0,Krone:0}}function ge(e){let t={...Mt};if(e&&e.boldClaims)for(let i of e.boldClaims)t[i]+=.12;let n=M.reduce((i,r)=>i+t[r],0);for(let i of M)t[i]/=n;return t}function St(e,t,n=null){let i=0;for(let s of M)s!==n&&(i+=e[s]);let r=t()*i,l=null;for(let s of M)if(s!==n&&(l=s,r-=e[s],r<=0))return s;return l}function Ct(e,t){let n=e.players[t],i=e.players.length,r=me();for(let o of n.hand)r[o.type]++;for(let o of e.reveals)for(let d of o.entries)r[d.actual]++;let l=me(),s=0;for(let o of M)l[o]=Math.max(0,he[o]-r[o]),s+=l[o];let c=e.players.map(()=>({claims:0,reveals:0,truths:0,lies:0,challenges:0,claimCounts:me(),revealsByClaim:{Dieb:{truths:0,total:0},W\u00E4chter:{truths:0,total:0},H\u00E4ndler:{truths:0,total:0},Krone:{truths:0,total:0}}}));for(let o of e.reveals){for(let p of o.entries){let u=c[p.playerId];u.claims++,u.claimCounts[p.claim]++;let f=u.revealsByClaim[p.claim];f.total++,u.reveals++,p.claim===p.actual?(u.truths++,f.truths++):u.lies++}let d=c[o.challengerId];d&&d.challenges++}return{meIdx:t,n:i,nextIdx:(t+1)%i,hand:n.hand.map(o=>({id:o.id,type:o.type})),handCount:n.hand.length,gold:e.players.map(o=>o.gold),crowns:e.players.map(o=>o.crowns),handCounts:e.players.map(o=>o.hand.length),deckCount:e.deck.length,discardCount:e.discard.length,center:e.center.map(o=>({playerId:o.playerId,claim:o.claim})),mustChallenge:e.center.length>=L,unseen:l,unseenTotal:s,stats:c,characters:e.players.map(o=>o.characterId?_(o.characterId):null),players:e.players.map(o=>({id:o.id,isHuman:o.isHuman,characterId:o.characterId,difficulty:o.difficulty}))}}function Tt(e,t){if(e.players[t].isHuman)return .47;let i=e.characters[t];return .6-.42*(i?i.bluff:.35)}function At(e,t,n,i){let r=e.stats[t],l=Tt(e,t),s=(r.truths+i*l)/(r.reveals+i),c=r.revealsByClaim[n],o=(c.truths+2*s)/(c.total+2);return z(o+(Lt[n]||0),.05,.95)}function Gt(e,t,n,i=P.schwer){var d;let r=(d=i.historyK)!=null?d:2,l=At(e,t,n,r),s=Math.max(.02,e.unseenTotal>0?e.unseen[n]/e.unseenTotal:.25),c=ge(e.characters[t])[n],o=s*l/(s*l+(1-s)*(1-l)*c+1e-9);return z(o,.01,.99)}function qe(e,t,n){let i=e.characters[t],r=i?i.margin:.06,l=i?i.suspicion:1;return n.marginBonus+(r-.06)+(l-1)*.08}function Dt(e,t,n,i){var k;let r=e.stats[t],l=e.characters[t],s=.6-.42*(l?l.bluff:.4),c=(k=i.repK)!=null?k:2.5,o=(r.truths+c*s)/(r.reveals+c),d=r.revealsByClaim[n],p=z((d.truths+2*o)/(d.total+2),.05,.95),u=Math.max(.02,e.unseenTotal>0?e.unseen[n]/e.unseenTotal:.25),f=ge(l)[n];return z(u*p/(u*p+(1-u)*(1-p)*f+1e-9),.01,.99)}function It(e,t,n,i,r,l){var p;let s=e.players[t],c=2/(2+_e[n]),o;if(s.isHuman)o=.2;else{let u=P[s.difficulty]||P.mittel;o=u.mode==="ev"?qe(e,t,u):.14}let d=1/(1+Math.exp((i-(c+o))/.045));return d=z(d+(l()-.5)*2*((p=r.noiseQ)!=null?p:0),.05,.97),d}function Et(e,t,n,i){var o;let r=e.center[e.center.length-1],l=(i()-.5)*2*((o=n.noise)!=null?o:0),s=z(Gt(e,r.playerId,r.claim,n)+l,.01,.99),c=2/(2+_e[r.claim]);return s<c+qe(e,t,n)}function Ht(e,t,n,i,r,l){var u,f;let s=e.center.length===L-1,c=n===i,o=c?2+$t[i]:-2-((u=r.caughtPenalty)!=null?u:0);c&&(o+=(f=r.truthBonus)!=null?f:0);let d;if(s)d=o;else{let k=Dt(e,t,i,r),w=It(e,e.nextIdx,i,k,r,l);d=w*o+(1-w)*xt[i]}let p=e.characters[t];return!c&&p&&p.boldClaims&&p.boldClaims.includes(i)&&(d+=.15),d}function Kt(e,t,n,i){var u;let r=[],l=new Set;for(let f of e.hand)if(!l.has(f.type)){l.add(f.type);for(let k of M)r.push({type:"play",cardId:f.id,actual:f.type,claim:k,ev:Ht(e,t,f.type,k,n,i)})}let s=Math.max(.02,(u=n.temp)!=null?u:.2),c=Math.max(...r.map(f=>f.ev)),o=r.map(f=>Math.exp((f.ev-c)/s)),d=o.reduce((f,k)=>f+k,0),p=i()*d;for(let f=0;f<r.length;f++)if(p-=o[f],p<=0)return r[f];return r[r.length-1]}function zt(e,t,n){var s;let i=e.characters[t]||{suspicion:1,bluff:.4};if(e.center.length>0){let c=e.center[e.center.length-1],o=.06+.07*((s=i.suspicion)!=null?s:1)+(c.claim==="Krone"?.18:c.claim==="H\xE4ndler"?.08:.02)+.04*e.center.length;if(n()<o)return{type:"challenge"}}let r=e.hand[Math.floor(n()*e.hand.length)],l;return n()<.6?l=r.type:l=St(ge(i),n,r.type),{type:"play",cardId:r.id,claim:l}}function Qe(e,t,n={}){let i=e.players[t];if(!i)throw new Error("Unknown AI seat");let r=n.difficulty||i.difficulty||"mittel",l=n.rng||Math.random,s=P[r]||P.mittel,c=Ct(e,t);return c.hand.length===0?{type:"challenge"}:c.mustChallenge?{type:"challenge"}:s.mode==="easy"?zt(c,t,l):c.center.length>0&&Et(c,t,s,l)?{type:"challenge"}:Kt(c,t,s,l)}var ye="kronenklau.save.v1",Fe="kronenklau.settings.v1",O=Object.freeze({humanName:"Ron",opponents:2,difficulty:"mittel",sound:!0,vibration:!0});function Q(){try{return typeof localStorage=="undefined"?null:localStorage}catch{return null}}function Ue(){let e=Q();if(!e)return{...O};try{let t=e.getItem(Fe);if(!t)return{...O};let n=JSON.parse(t);return R(n)}catch{return{...O}}}function R(e){var l;let t=e&&typeof e=="object"?e:{},n=String((l=t.humanName)!=null?l:"").trim().slice(0,14),i=Math.min(4,Math.max(1,Math.round(Number(t.opponents)||O.opponents))),r=["leicht","mittel","schwer"].includes(t.difficulty)?t.difficulty:O.difficulty;return{humanName:n||O.humanName,opponents:i,difficulty:r,sound:t.sound!==!1,vibration:t.vibration!==!1}}function F(e){let t=Q();if(t)try{t.setItem(Fe,JSON.stringify(R(e)))}catch{}}function be(){let e=Q();if(!e)return null;try{let t=e.getItem(ye);if(!t)return null;let n=JSON.parse(t);return Ot(n)?n:null}catch{return null}}function Ot(e){return!(!e||typeof e!="object"||!Array.isArray(e.players)||e.players.length<2||!["playing","reveal","over"].includes(e.phase)||!Array.isArray(e.deck)||!Array.isArray(e.discard)||!Array.isArray(e.center)||!Array.isArray(e.reveals)||!Array.isArray(e.log)||!Number.isInteger(e.turn)||e.turn<0||e.turn>=e.players.length)}function N(e){if(!e)return;let t=Q();if(t)try{t.setItem(ye,JSON.stringify(e))}catch{}}function Je(){let e=Q();if(e)try{e.removeItem(ye)}catch{}}var v=null,Z=null,Xe=!0,et=!0;function tt(e){Xe=!!e}function nt(e){et=!!e}function I(){if(typeof window=="undefined")return;let e=window.AudioContext||window.webkitAudioContext;if(e)try{v||(v=new e,Z=v.createGain(),Z.gain.value=.55,Z.connect(v.destination)),v.state==="suspended"&&v.resume().catch(()=>{})}catch{v=null}}function it(){return Xe?(I(),!!(v&&Z)):!1}function x({freq:e,to:t=null,dur:n=.1,type:i="sine",vol:r=.08,delay:l=0}){if(it())try{let s=v.currentTime+l,c=v.createOscillator(),o=v.createGain();c.type=i,c.frequency.setValueAtTime(e,s),t&&c.frequency.exponentialRampToValueAtTime(Math.max(20,t),s+n),o.gain.setValueAtTime(1e-4,s),o.gain.exponentialRampToValueAtTime(r,s+.012),o.gain.exponentialRampToValueAtTime(1e-4,s+n),c.connect(o),o.connect(Z),c.start(s),c.stop(s+n+.03)}catch{}}function Ye({dur:e=.12,vol:t=.05,delay:n=0,freq:i=1400}){if(it())try{let r=v.currentTime+n,l=Math.floor(v.sampleRate*e),s=v.createBuffer(1,l,v.sampleRate),c=s.getChannelData(0);for(let u=0;u<l;u++)c[u]=(Math.random()*2-1)*(1-u/l);let o=v.createBufferSource();o.buffer=s;let d=v.createBiquadFilter();d.type="bandpass",d.frequency.value=i,d.Q.value=.8;let p=v.createGain();p.gain.value=t,o.connect(d),d.connect(p),p.connect(Z),o.start(r)}catch{}}var g={click(){x({freq:660,to:520,dur:.055,type:"triangle",vol:.07})},card(){Ye({dur:.14,vol:.07,freq:1700}),x({freq:240,to:160,dur:.09,type:"triangle",vol:.06})},flip(){Ye({dur:.1,vol:.06,freq:2400}),x({freq:880,to:1180,dur:.09,type:"sine",vol:.05,delay:.05})},coin(){x({freq:1320,dur:.09,type:"sine",vol:.07}),x({freq:1760,dur:.16,type:"sine",vol:.06,delay:.06})},truth(){x({freq:523.25,dur:.16,type:"triangle",vol:.08}),x({freq:659.25,dur:.2,type:"triangle",vol:.08,delay:.1}),x({freq:783.99,dur:.3,type:"triangle",vol:.07,delay:.2})},lie(){x({freq:196,to:130,dur:.28,type:"sawtooth",vol:.055}),x({freq:146,to:98,dur:.3,type:"triangle",vol:.08,delay:.08})},turn(){x({freq:740,dur:.09,type:"sine",vol:.05}),x({freq:988,dur:.12,type:"sine",vol:.045,delay:.08})},win(){[523.25,659.25,783.99,1046.5,1318.5].forEach((t,n)=>x({freq:t,dur:.28,type:"triangle",vol:.085,delay:n*.12})),x({freq:1046.5,dur:.5,type:"sine",vol:.05,delay:.62})},lose(){[392,329.63,261.63,196].forEach((t,n)=>x({freq:t,dur:.3,type:"triangle",vol:.08,delay:n*.16}))}};function D(e){if(et)try{typeof navigator!="undefined"&&typeof navigator.vibrate=="function"&&navigator.vibrate(e)}catch{}}var le={Dieb:{name:"Dieb",title:"DIEB",short:"Zweifler zahlt 1 Gold extra",effectLines:["Der Zweifler zahlt","1 Gold extra."],aria:"Der Zweifler zahlt 1 Gold extra."},W\u00E4chter:{name:"W\xE4chter",title:"W\xC4CHTER",short:"Zweifler zahlt 3 Gold statt 2",effectLines:["Der Zweifler zahlt","3 Gold statt 2."],aria:"Der Zweifler zahlt 3 Gold statt 2."},H\u00E4ndler:{name:"H\xE4ndler",title:"H\xC4NDLER",short:"Du nimmst 1 Gold von der Bank",effectLines:["Du nimmst 1 Gold","von der Bank."],aria:"Du nimmst 1 Gold von der Bank."},Krone:{name:"Krone",title:"KRONE",short:"2 Gold von der Bank, z\xE4hlt 3 Gold",effectLines:["Du nimmst 2 Gold","von der Bank.","Z\xE4hlt 3 Gold."],aria:"Du nimmst 2 Gold von der Bank und legst die Krone offen ab. Sie z\xE4hlt 3 Gold."}},U="Georgia, 'Palatino Linotype', 'Book Antiqua', 'Times New Roman', serif",ve="'Segoe UI', 'Helvetica Neue', Arial, sans-serif",at=0;function lt(){return at+=1,"k"+at}function Rt(e){return`<defs>
    <linearGradient id="bg-${e}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0e3f48"/>
      <stop offset="0.5" stop-color="#082c34"/>
      <stop offset="1" stop-color="#041a20"/>
    </linearGradient>
    <linearGradient id="panel-${e}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#12525d"/>
      <stop offset="1" stop-color="#072b33"/>
    </linearGradient>
    <linearGradient id="gold-${e}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f8dd8a"/>
      <stop offset="0.5" stop-color="#e2b04a"/>
      <stop offset="1" stop-color="#a8742a"/>
    </linearGradient>
    <linearGradient id="goldL-${e}" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#fdeeb9"/>
      <stop offset="0.55" stop-color="#eac05e"/>
      <stop offset="1" stop-color="#c08d33"/>
    </linearGradient>
    <linearGradient id="wood-${e}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8a5c30"/>
      <stop offset="1" stop-color="#55351a"/>
    </linearGradient>
    <linearGradient id="blade-${e}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbf5dd"/>
      <stop offset="1" stop-color="#b3a06a"/>
    </linearGradient>
    <clipPath id="clip-${e}">
      <rect x="38" y="128" width="424" height="340" rx="8"/>
    </clipPath>
  </defs>`}function ke(e){return`<g fill="#ffe9a8" opacity="${e}">
    <polygon points="240,128 160,468 262,468"/>
    <polygon points="262,128 316,468 432,468"/>
    <polygon points="250,128 200,468 336,468"/>
  </g>`}function S(e,t,n,i,r=1){let l=n*.26;return`<path d="M${e},${t-n} L${e+l},${t-l} L${e+n},${t} L${e+l},${t+l} L${e},${t+n} L${e-l},${t+l} L${e-n},${t} L${e-l},${t-l} Z" fill="${i}" opacity="${r}"/>`}function B(e,t,n,i){let r=Math.max(1.6,n*.12);return`<g>
    <circle cx="${e}" cy="${t}" r="${n}" fill="url(#gold-${i})" stroke="#7c5520" stroke-width="${r}"/>
    <circle cx="${e}" cy="${t}" r="${n*.74}" fill="none" stroke="#a97b2e" stroke-width="${r*.8}" opacity="0.85"/>
    ${S(e,t,n*.42,"#8f6423",.85)}
    <path d="M${e-n*.62},${t-n*.3} A${n*.7},${n*.7} 0 0 1 ${e-n*.1},${t-n*.7}" fill="none" stroke="#fff3cf" stroke-width="${r}" stroke-linecap="round" opacity="0.7"/>
  </g>`}function rt(e,t,n,i){return`<g transform="translate(${t} ${n}) scale(${i}) translate(-250 -290)">
    <path d="M152,332 C146,298 132,262 128,240 C148,250 168,272 180,300 Z" fill="url(#gold-${e})"/>
    <circle cx="128" cy="236" r="12" fill="url(#goldL-${e})"/>
    <path d="M176,332 C174,290 188,260 202,236 C212,262 218,296 214,332 Z" fill="url(#goldL-${e})"/>
    <circle cx="202" cy="230" r="13" fill="url(#goldL-${e})"/>
    <path d="M224,332 C224,286 234,252 250,222 C266,252 276,286 276,332 Z" fill="url(#gold-${e})"/>
    <circle cx="250" cy="214" r="15" fill="url(#goldL-${e})"/>
    <circle cx="234" cy="240" r="8" fill="url(#gold-${e})"/>
    <circle cx="266" cy="240" r="8" fill="url(#gold-${e})"/>
    <path d="M286,332 C282,296 288,262 298,236 C312,260 326,290 324,332 Z" fill="url(#goldL-${e})"/>
    <circle cx="298" cy="230" r="13" fill="url(#goldL-${e})"/>
    <path d="M320,300 C332,272 352,250 372,240 C368,262 354,298 348,332 Z" fill="url(#gold-${e})"/>
    <circle cx="372" cy="236" r="12" fill="url(#goldL-${e})"/>
    <rect x="150" y="316" width="200" height="46" rx="14" fill="url(#gold-${e})" stroke="#8a5f22" stroke-width="3"/>
    <rect x="158" y="320" width="184" height="12" rx="6" fill="#fdeeb9" opacity="0.55"/>
    <ellipse cx="250" cy="361" rx="94" ry="13" fill="#95661f"/>
    <ellipse cx="250" cy="356" rx="94" ry="12" fill="url(#gold-${e})"/>
    <circle cx="178" cy="344" r="8" fill="#fdeeb9" stroke="#8a5f22" stroke-width="2.5"/>
    <circle cx="214" cy="347" r="8" fill="#fdeeb9" stroke="#8a5f22" stroke-width="2.5"/>
    <circle cx="250" cy="349" r="9" fill="#fff3cf" stroke="#8a5f22" stroke-width="2.5"/>
    <circle cx="286" cy="347" r="8" fill="#fdeeb9" stroke="#8a5f22" stroke-width="2.5"/>
    <circle cx="322" cy="344" r="8" fill="#fdeeb9" stroke="#8a5f22" stroke-width="2.5"/>
  </g>`}function Nt(e){return`
    <rect x="38" y="128" width="424" height="340" fill="url(#panel-${e})"/>
    ${ke(.055)}
    <circle cx="378" cy="194" r="52" fill="#f3d27a" opacity="0.14"/>
    <circle cx="378" cy="194" r="34" fill="#f3d27a" opacity="0.22"/>
    <path d="M38,424 L104,396 L150,424 L206,388 L262,420 L318,392 L380,416 L424,396 L462,412 L462,468 L38,468 Z" fill="#051b21" opacity="0.92"/>
    <!-- cloak -->
    <path d="M120,468 L146,330 C154,252 188,198 250,186 C312,198 346,252 354,330 L380,468 Z" fill="#0a232b" stroke="#16414b" stroke-width="3"/>
    <path d="M146,330 C154,252 188,198 250,186" fill="none" stroke="#b8893c" stroke-width="4" opacity="0.55" stroke-linecap="round"/>
    <ellipse cx="250" cy="276" rx="42" ry="50" fill="#031217"/>
    <path d="M220,296 Q250,326 280,296 L273,318 Q250,338 227,318 Z" fill="#8f6a30"/>
    <ellipse cx="234" cy="272" rx="10" ry="4" fill="#f8dd8a" transform="rotate(14 234 272)"/>
    <ellipse cx="266" cy="272" rx="10" ry="4" fill="#f8dd8a" transform="rotate(-14 266 272)"/>
    <path d="M192,246 C214,232 286,232 308,246 L322,300 C290,268 210,268 178,300 Z" fill="#0f333d" opacity="0.92"/>
    <!-- left arm and pouch -->
    <path d="M172,312 C130,346 128,384 156,400" fill="none" stroke="#0a232b" stroke-width="34" stroke-linecap="round"/>
    <path d="M128,404 Q116,372 148,364 L178,364 Q210,372 198,404 Q196,442 163,444 Q130,442 128,404 Z" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="3"/>
    <path d="M146,366 L163,350 L180,366" fill="none" stroke="#7c5520" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="150" cy="372" r="10" fill="url(#goldL-${e})" stroke="#7c5520" stroke-width="2"/>
    <circle cx="176" cy="372" r="10" fill="url(#goldL-${e})" stroke="#7c5520" stroke-width="2"/>
    ${S(163,414,13,"#8f6423",.9)}
    <!-- right arm and dagger -->
    <path d="M330,312 C372,340 388,372 372,396" fill="none" stroke="#0a232b" stroke-width="34" stroke-linecap="round"/>
    <path d="M352,352 L412,288 L424,300 L364,364 Z" fill="url(#blade-${e})" stroke="#7d6b3a" stroke-width="2"/>
    <path d="M357,352 L412,294 L418,300 L363,358 Z" fill="#fff7dd" opacity="0.55"/>
    <line x1="340" y1="346" x2="378" y2="384" stroke="#e2b04a" stroke-width="9" stroke-linecap="round"/>
    <line x1="326" y1="360" x2="348" y2="382" stroke="#7c5520" stroke-width="10" stroke-linecap="round"/>
    <circle cx="323" cy="363" r="8" fill="url(#goldL-${e})" stroke="#7c5520" stroke-width="2"/>
    <circle cx="347" cy="366" r="15" fill="#0c2830"/>
    ${B(408,414,15,e)}
    ${B(430,380,11,e)}
    ${S(116,190,10,"#f3d27a",.7)}
    ${S(420,226,7,"#f3d27a",.6)}
  `}function Zt(e){return`
    <rect x="38" y="128" width="424" height="340" fill="url(#panel-${e})"/>
    ${ke(.04)}
    <!-- stone pillars -->
    <rect x="92" y="204" width="62" height="264" fill="#6f797b"/>
    <rect x="92" y="204" width="12" height="264" fill="#8e999a" opacity="0.8"/>
    <rect x="84" y="192" width="78" height="18" rx="3" fill="#8e999a"/>
    <rect x="92" y="252" width="62" height="5" fill="#4b5557" opacity="0.7"/>
    <rect x="92" y="310" width="62" height="5" fill="#4b5557" opacity="0.7"/>
    <rect x="92" y="368" width="62" height="5" fill="#4b5557" opacity="0.7"/>
    <rect x="92" y="426" width="62" height="5" fill="#4b5557" opacity="0.7"/>
    <rect x="346" y="204" width="62" height="264" fill="#606a6c"/>
    <rect x="346" y="204" width="12" height="264" fill="#7f8a8c" opacity="0.8"/>
    <rect x="338" y="192" width="78" height="18" rx="3" fill="#8e999a"/>
    <rect x="346" y="252" width="62" height="5" fill="#414b4d" opacity="0.7"/>
    <rect x="346" y="310" width="62" height="5" fill="#414b4d" opacity="0.7"/>
    <rect x="346" y="368" width="62" height="5" fill="#414b4d" opacity="0.7"/>
    <rect x="346" y="426" width="62" height="5" fill="#414b4d" opacity="0.7"/>
    <!-- gate -->
    <path d="M154,468 L154,272 A96,96 0 0 1 346,272 L346,468 Z" fill="url(#wood-${e})"/>
    <g stroke="#3f2914" stroke-width="4" opacity="0.75">
      <line x1="186" y1="212" x2="186" y2="468"/>
      <line x1="218" y1="190" x2="218" y2="468"/>
      <line x1="250" y1="182" x2="250" y2="468"/>
      <line x1="282" y1="190" x2="282" y2="468"/>
      <line x1="314" y1="212" x2="314" y2="468"/>
    </g>
    <path d="M154,468 L154,272 A96,96 0 0 1 346,272 L346,468" fill="none" stroke="#3a2612" stroke-width="9"/>
    <path d="M158,468 L158,272 A92,92 0 0 1 342,272 L342,468" fill="none" stroke="#d9a94a" stroke-width="3" opacity="0.85"/>
    <rect x="38" y="460" width="424" height="8" fill="#04171c" opacity="0.55"/>
    <!-- spear -->
    <line x1="130" y1="158" x2="130" y2="466" stroke="#7a5320" stroke-width="7" stroke-linecap="round"/>
    <path d="M130,132 L146,170 L130,162 L114,170 Z" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="2"/>
    <!-- knight -->
    <path d="M218,376 L244,376 L240,452 L208,452 Z" fill="#b8892f"/>
    <path d="M256,376 L282,376 L292,452 L260,452 Z" fill="#a87a2a"/>
    <rect x="204" y="446" width="40" height="20" rx="8" fill="#5d3f1d"/>
    <rect x="256" y="446" width="40" height="20" rx="8" fill="#5d3f1d"/>
    <circle cx="228" cy="400" r="15" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="3"/>
    <circle cx="272" cy="400" r="15" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="3"/>
    <path d="M204,332 L296,332 L310,388 L190,388 Z" fill="#c9983a" stroke="#7c5520" stroke-width="3"/>
    <line x1="250" y1="334" x2="250" y2="388" stroke="#7c5520" stroke-width="3"/>
    <path d="M194,262 Q250,242 306,262 L302,328 Q250,344 198,328 Z" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="4"/>
    <line x1="250" y1="258" x2="250" y2="336" stroke="#7c5520" stroke-width="3" opacity="0.65"/>
    <ellipse cx="222" cy="282" rx="18" ry="10" fill="#fff2c4" opacity="0.35"/>
    <rect x="200" y="322" width="100" height="16" rx="4" fill="#6a4420"/>
    <rect x="240" y="318" width="20" height="24" rx="4" fill="url(#goldL-${e})" stroke="#7c5520" stroke-width="2"/>
    <ellipse cx="194" cy="272" rx="28" ry="22" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="4"/>
    <ellipse cx="306" cy="272" rx="28" ry="22" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="4"/>
    <rect x="232" y="238" width="36" height="20" rx="8" fill="#c9983a"/>
    <path d="M212,242 L212,208 C212,166 288,166 288,208 L288,242 Z" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="4"/>
    <path d="M220,206 L280,206 L272,228 L228,228 Z" fill="#12262b"/>
    <line x1="232" y1="214" x2="268" y2="214" stroke="#f3d27a" stroke-width="3" opacity="0.85"/>
    <line x1="250" y1="172" x2="250" y2="206" stroke="#7c5520" stroke-width="3" opacity="0.6"/>
    <path d="M196,282 L160,300 L134,296" fill="none" stroke="#c9983a" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="132" cy="298" r="14" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="3"/>
    <!-- shield -->
    <circle cx="350" cy="352" r="66" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="5"/>
    <circle cx="350" cy="352" r="50" fill="none" stroke="#9a6c2a" stroke-width="5" opacity="0.8"/>
    <g stroke="#9a6c2a" stroke-width="4" opacity="0.6">
      <line x1="350" y1="302" x2="350" y2="402"/>
      <line x1="300" y1="352" x2="400" y2="352"/>
      <line x1="315" y1="317" x2="385" y2="387"/>
      <line x1="385" y1="317" x2="315" y2="387"/>
    </g>
    <circle cx="350" cy="352" r="18" fill="url(#goldL-${e})" stroke="#7c5520" stroke-width="4"/>
    <path d="M300,326 A62,62 0 0 1 336,292" fill="none" stroke="#fff2c4" stroke-width="4" opacity="0.55" stroke-linecap="round"/>
    ${S(78,230,8,"#f3d27a",.6)}
    ${S(428,224,7,"#f3d27a",.55)}
  `}function Bt(e){return`
    <rect x="38" y="128" width="424" height="340" fill="url(#panel-${e})"/>
    ${ke(.045)}
    <!-- coat -->
    <path d="M116,468 C124,392 168,336 250,326 C332,336 376,392 384,468 Z" fill="#091e25"/>
    <path d="M116,468 C124,392 168,336 250,326" fill="none" stroke="#c9983a" stroke-width="5" opacity="0.7"/>
    <!-- shirt and vest -->
    <path d="M224,330 L250,396 L276,330 Z" fill="#e9dcc0"/>
    <path d="M214,334 L250,400 L250,468 L192,468 Z" fill="#7a5a2c"/>
    <path d="M286,334 L250,400 L250,468 L308,468 Z" fill="#6a4e26"/>
    <line x1="224" y1="332" x2="250" y2="398" stroke="#e2b04a" stroke-width="5"/>
    <line x1="276" y1="332" x2="250" y2="398" stroke="#e2b04a" stroke-width="5"/>
    <circle cx="250" cy="408" r="5" fill="#0a1e25"/>
    <circle cx="250" cy="432" r="5" fill="#0a1e25"/>
    <circle cx="250" cy="456" r="5" fill="#0a1e25"/>
    <!-- head under the hat -->
    <ellipse cx="250" cy="268" rx="42" ry="46" fill="#07161c"/>
    <path d="M214,252 Q200,288 224,316 Q224,292 240,270 Z" fill="#d9a441"/>
    <!-- hat -->
    <ellipse cx="250" cy="232" rx="122" ry="26" fill="#0b1f26"/>
    <path d="M192,238 L186,160 Q218,142 250,142 Q282,142 314,160 L308,238 Z" fill="#11282f"/>
    <path d="M194,216 L306,216 L308,236 L192,236 Z" fill="#b8892f"/>
    <path d="M190,158 L236,150 L232,216 L194,216 Z" fill="#d9a94a" opacity="0.85"/>
    <!-- left arm and treasure chest -->
    <path d="M176,330 C140,356 128,390 140,418" fill="none" stroke="#091e25" stroke-width="34" stroke-linecap="round"/>
    <ellipse cx="142" cy="466" rx="52" ry="8" fill="#031217" opacity="0.6"/>
    <rect x="94" y="410" width="96" height="56" rx="6" fill="#8a5c30" stroke="#452a14" stroke-width="3"/>
    <path d="M90,412 Q90,378 142,378 Q194,378 194,412 Z" fill="#a26c38" stroke="#452a14" stroke-width="3"/>
    <rect x="108" y="384" width="9" height="82" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="1.5"/>
    <rect x="167" y="384" width="9" height="82" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="1.5"/>
    <rect x="133" y="404" width="18" height="20" rx="3" fill="url(#goldL-${e})" stroke="#7c5520" stroke-width="2"/>
    <!-- right arm and scales -->
    <path d="M324,330 C360,352 376,384 368,414" fill="none" stroke="#091e25" stroke-width="34" stroke-linecap="round"/>
    <line x1="384" y1="330" x2="384" y2="426" stroke="url(#gold-${e})" stroke-width="6" stroke-linecap="round"/>
    <path d="M384,330 L344,342" stroke="#e2b04a" stroke-width="5" stroke-linecap="round"/>
    <path d="M384,330 L424,338" stroke="#e2b04a" stroke-width="5" stroke-linecap="round"/>
    <g stroke="#c9983a" stroke-width="2.5">
      <line x1="346" y1="343" x2="330" y2="392"/>
      <line x1="346" y1="343" x2="362" y2="392"/>
      <line x1="424" y1="338" x2="410" y2="388"/>
      <line x1="424" y1="338" x2="442" y2="388"/>
    </g>
    <path d="M320,392 L372,392 Q360,412 346,412 Q332,412 320,392 Z" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="2"/>
    <path d="M400,388 L452,388 Q440,408 426,408 Q412,408 400,388 Z" fill="url(#gold-${e})" stroke="#7c5520" stroke-width="2"/>
    <ellipse cx="384" cy="430" rx="18" ry="6" fill="#b8892f"/>
    <circle cx="372" cy="408" r="14" fill="#0c2229"/>
    <!-- coins -->
    ${B(196,342,26,e)}
    ${B(296,300,20,e)}
    ${B(318,356,22,e)}
    ${B(150,332,14,e)}
    ${S(432,208,8,"#f3d27a",.6)}
  `}function Wt(e){return`
    <rect x="38" y="128" width="424" height="340" fill="url(#panel-${e})"/>
    <g fill="#ffe9a8">
      <polygon points="236,128 150,468 250,468" opacity="0.1"/>
      <polygon points="262,128 330,468 430,468" opacity="0.09"/>
      <polygon points="250,128 210,468 340,468" opacity="0.1"/>
      <polygon points="244,128 96,468 190,468" opacity="0.06"/>
      <polygon points="256,128 400,468 470,468" opacity="0.06"/>
    </g>
    <!-- pedestal -->
    <ellipse cx="250" cy="450" rx="164" ry="20" fill="#3e4749" opacity="0.7"/>
    <path d="M106,394 L106,436 A144,22 0 0 0 394,436 L394,394 Z" fill="#7c8688"/>
    <ellipse cx="250" cy="394" rx="144" ry="24" fill="#f1cd76"/>
    <ellipse cx="250" cy="394" rx="144" ry="24" fill="none" stroke="#c9983a" stroke-width="3"/>
    <path d="M150,414 l16,10 l-10,10 l14,8" fill="none" stroke="#5a6466" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330,408 l-14,12 l10,8 l-12,10" fill="none" stroke="#5a6466" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M240,430 l10,8 l12,-4" fill="none" stroke="#5a6466" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="250" cy="394" rx="86" ry="13" fill="#3a2f12" opacity="0.35"/>
    ${rt(e,250,300,.98)}
    ${S(128,210,12,"#fbe8a8",.85)}
    ${S(374,246,10,"#fbe8a8",.75)}
    ${S(398,196,6,"#fbe8a8",.6)}
    ${S(110,292,6,"#fbe8a8",.55)}
  `}var jt={Dieb:Nt,W\u00E4chter:Zt,H\u00E4ndler:Bt,Krone:Wt};function Vt(e){return`<rect x="6" y="6" width="488" height="688" rx="30" fill="url(#bg-${e})" stroke="#d9a94a" stroke-width="5"/>
    <rect x="20" y="20" width="460" height="660" rx="22" fill="none" stroke="#e7bc5c" stroke-width="2" opacity="0.75"/>
    <line x1="8" y1="112" x2="492" y2="112" stroke="#e0b257" stroke-width="3"/>
    <line x1="20" y1="120" x2="480" y2="120" stroke="#e0b257" stroke-width="1.5" opacity="0.7"/>
    <line x1="8" y1="477" x2="492" y2="477" stroke="#e0b257" stroke-width="3"/>
    <line x1="20" y1="485" x2="480" y2="485" stroke="#e0b257" stroke-width="1.5" opacity="0.7"/>`}function Pt(e){let t=e.effectLines.length,n=t===1?578:t===2?562:548,i=e.effectLines.map((r,l)=>`<text x="250" y="${n+l*38}" text-anchor="middle" font-family="${U}" font-size="29" fill="#f4e8cd">${r}</text>`).join("");return`<text x="250" y="86" text-anchor="middle" font-family="${U}" font-size="54" font-weight="bold" letter-spacing="2" fill="#f3dfb0">${e.title}</text>
    <text x="250" y="520" text-anchor="middle" font-family="${ve}" font-size="20" font-weight="bold" letter-spacing="3.5" fill="#e0b257">EFFEKT</text>
    ${i}
    <text x="250" y="668" text-anchor="middle" font-family="${ve}" font-size="15" letter-spacing="2.5" fill="#86a9ab">KRONENKLAU</text>`}function W(e,t=""){let n=le[e];if(!n)return J(t);let i=lt();return`<svg class="card-svg ${t}" viewBox="0 0 500 700" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${n.name}: ${n.aria}">${Rt(i)}${Vt(i)}<g clip-path="url(#clip-${i})">${jt[e](i)}</g><rect x="38" y="128" width="424" height="340" rx="8" fill="none" stroke="#c9973f" stroke-width="2.5" opacity="0.85"/>${Pt(n)}</svg>`}function J(e=""){let t=lt();return`<svg class="card-svg card-back ${e}" viewBox="0 0 500 700" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kartenr\xFCckseite Kronenklau">
    <defs>
      <linearGradient id="bg-${t}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0c363f"/>
        <stop offset="1" stop-color="#03151a"/>
      </linearGradient>
      <linearGradient id="gold-${t}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#8a7440"/>
        <stop offset="0.5" stop-color="#6f5a2e"/>
        <stop offset="1" stop-color="#4c3c1e"/>
      </linearGradient>
      <linearGradient id="goldL-${t}" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0" stop-color="#93804a"/>
        <stop offset="1" stop-color="#6a562c"/>
      </linearGradient>
    </defs>
    <rect x="6" y="6" width="488" height="688" rx="30" fill="url(#bg-${t})" stroke="#d9a94a" stroke-width="5"/>
    <rect x="20" y="20" width="460" height="660" rx="22" fill="none" stroke="#e7bc5c" stroke-width="2" opacity="0.75"/>
    <g fill="#ffe9a8" opacity="0.07">
      <polygon points="250,250 130,560 250,560"/>
      <polygon points="250,250 290,560 400,560"/>
      <polygon points="240,250 180,560 300,560"/>
      <polygon points="262,250 330,560 430,560"/>
    </g>
    <text x="250" y="146" text-anchor="middle" font-family="${U}" font-size="52" font-weight="bold" letter-spacing="2" fill="#f0c86a">KRONENKLAU</text>
    <text x="250" y="190" text-anchor="middle" font-family="${U}" font-size="25" fill="#d8b46a">Ein Spiel um Gold und L\xFCgen</text>
    <ellipse cx="250" cy="470" rx="120" ry="16" fill="#000" opacity="0.35"/>
    ${rt(t,250,372,1.02)}
    <text x="250" y="612" text-anchor="middle" font-family="${ve}" font-size="22" letter-spacing="1.5" fill="#dcb45f">2\u20135 Spieler \xB7 20 Minuten</text>
    <text x="250" y="652" text-anchor="middle" font-family="${U}" font-size="17" font-style="italic" fill="#86a9ab">Gold, Krone, L\xFCge.</text>
  </svg>`}var _t={crown:'<path d="M3 18.5h18l1.4-10.5-5.2 3.6L12 4.5l-5.2 7.1L1.6 8z" fill="currentColor" stroke="none"/><rect x="4" y="19.5" width="16" height="2" rx="1" fill="currentColor" stroke="none"/>',coin:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l3.2 4.5-3.2 4.5L8.8 12z" fill="currentColor" stroke="none" opacity=".85"/>',dieb:'<path d="M20 4l-9 9"/><path d="M20 4c-1.2 2.4-2 4-3.6 5.4"/><path d="M8 16l-4 4"/><path d="M5.5 12.5l6 6"/><path d="M11 13l-2-2"/>',waechter:'<path d="M12 3l7 2.5V11c0 4.3-2.8 7.1-7 9-4.2-1.9-7-4.7-7-9V5.5z"/><path d="M12 7.5v7"/>',haendler:'<path d="M9 4h6l-1.4 3h-3.2z"/><path d="M8 8.5h8c2.8 2.8 3.7 5.8 2.8 8.6-.8 2.6-3.7 3.9-6.8 3.9s-6-1.3-6.8-3.9C4.3 14.3 5.2 11.3 8 8.5z"/><path d="M12 11.5v6"/>',cards:'<rect x="8" y="5" width="11" height="15" rx="2"/><path d="M5 8v9.5A1.5 1.5 0 0 0 6.5 19H15"/>',scroll:'<path d="M6 4h12v16H6z"/><path d="M9 8.5h6M9 12h6M9 15.5h4"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',back:'<path d="M15 5l-7 7 7 7"/>',soundOn:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',soundOff:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 1 1 3.7 2.3c-.9.5-1.2 1-1.2 2"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',shuffle:'<path d="M4 7h3.5c4 0 5 10 9 10H20"/><path d="M4 17h3.5c1.4 0 2.4-1.2 3.3-2.8M13.2 9.8C14.1 8.2 15.1 7 16.5 7H20"/><path d="M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5.5H5a3 3 0 0 0 3 4M16 5.5h3a3 3 0 0 1-3 4"/><path d="M12 13v3.5M8.5 20h7M10 16.5h4V20h-4z"/>',bolt:'<path d="M13 3L5 13.5h5.5L10 21l8-10.5h-5.5z"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',install:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>'};function h(e,t=""){let n=_t[e]||"";return`<svg class="icon ${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${n}</svg>`}var re={Dieb:"dieb",W\u00E4chter:"waechter",H\u00E4ndler:"haendler",Krone:"crown"};function m(e){return String(e!=null?e:"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Y(e){return e.players.findIndex(t=>t.isHuman)}function qt(e){return e.isHuman?"Du":m(e.name)}function st(e,t){let n=e.lastGold?e.lastGold[t.id]:void 0;return n===void 0||n===t.gold?"":t.gold>n?"gold-up":"gold-down"}function ot(e){if(!e)return"";let t="";for(let n=0;n<Math.min(e,6);n++)t+=`<span class="open-crown">${h("crown")}</span>`;return`<span class="open-crowns" title="${e} offene ${e===1?"Krone":"Kronen"}">${t}</span>`}function Qt(e,t){let n=Y(t);if(n<0)return"";let i=t.players[n].hand.find(l=>l.id===e.ui.selectedCardId);if(!i)return"";let r=M.map(l=>{let s=le[l],c=l===i.type;return`<button class="claim-btn claim-${l}" data-action="choose-claim" data-claim="${l}">
      <span class="claim-ico">${h(re[l])}</span>
      <span class="claim-text">
        <span class="claim-name">\u201E${m(l)}\u201C</span>
        <span class="claim-desc">${s.short}</span>
      </span>
      ${c?'<span class="truth-tag">Wahrheit</span>':'<span class="lie-tag">Bluff</span>'}
    </button>`}).join("");return`<div class="backdrop sheet-backdrop" data-action="backdrop" data-kind="sheet">
    <div class="sheet claim-sheet" role="dialog" aria-modal="true" aria-label="Ansage w\xE4hlen">
      <div class="sheet-grab"></div>
      <div class="claim-head">
        <div class="claim-card-mini">${W(i.type)}</div>
        <div class="claim-head-text">
          <h3>Was sagst du?</h3>
          <p>Du legst deine Karte <b>${m(i.type)}</b> verdeckt ab und sagst laut, was sie sein soll. L\xFCgen ist erlaubt.</p>
        </div>
      </div>
      <div class="claim-grid">${r}</div>
      <button class="btn btn-ghost btn-block" data-action="close-sheet">Abbrechen</button>
    </div>
  </div>`}function Ft(e,t){let n=t.reveal,i=t.players[n.challengerId],r=t.players[n.claimantId],l=e.reveal?e.reveal.auto:!1,s=n.challengerId===Y(t)?`Du zweifelst die Ansage \u201E${m(n.claim)}\u201C an`:`${m(i.name)} zweifelt ${n.claimantId===Y(t)?"deine":`${m(r.name)}s`} Ansage \u201E${m(n.claim)}\u201C an`,c=n.changes.map(d=>{let p=t.players[d.playerId],u=d.delta>0?"+":"\u2212";return`<span class="change ${d.delta>0?"plus":"minus"}">${qt(p)} ${u}${Math.abs(d.delta)} Gold</span>`}).join(""),o=n.crownKept?'<div class="burst-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>':"";return`<div class="overlay reveal-overlay ${n.truthful?"is-truth":"is-lie"}" data-action="reveal-backdrop">
    <div class="reveal-panel" role="dialog" aria-modal="true" aria-label="Aufdecken">
      <div class="reveal-kicker">${s}</div>
      <div class="flip-wrap">
        <div class="flip-card" id="flip-card">
          <div class="flip-face flip-back">${J()}</div>
          <div class="flip-face flip-front">${W(n.actual)}</div>
        </div>
        ${o}
      </div>
      <div class="verdict ${n.truthful?"truth":"lie"}">${m(n.verdict)}</div>
      <div class="reveal-lines">
        ${n.lines.map(d=>`<p>${m(d)}</p>`).join("")}
      </div>
      <div class="gold-changes">${c}</div>
      <button class="btn btn-primary btn-xl btn-block" data-action="reveal-continue">
        Weiter ${h("arrow")}
      </button>
      ${l?'<div class="auto-bar"><i></i></div>':""}
    </div>
  </div>`}function Ut(e,t){let n=t.result,i=Y(t),r=n.winnerIds.map(u=>t.players[u]),l=i>=0&&n.winnerIds.includes(i),s,c;!n.tie&&l?(s="Du gewinnst!",c=`Mit ${n.ranking[0].total} Gold an der Spitze.`):n.tie?(s="Gleichstand!",c=`${r.map(f=>f.isHuman?"Du":m(f.name)).join(" und ")} teilen sich den Sieg mit ${n.ranking[0].total} Gold.`):(s=`${m(r[0].name)} gewinnt!`,c=`${m(r[0].name)} holt sich mit ${n.ranking[0].total} Gold die Krone.`);let o=n.ranking.map(u=>{let f=t.players[u.playerId],k=u.rank===1?h("crown"):`${u.rank}.`,w=u.crowns>0?`${u.gold} Gold + ${u.crowns} \xD7 ${V} Krone${u.crowns>1?"n":""}`:`${u.gold} Gold`;return`<li class="rank-row ${u.isHuman?"me":""} ${u.rank===1?"winner":""}">
        <span class="rank-num">${k}</span>
        <span class="rank-main">
          <span class="rank-name">${m(u.name)}${u.isHuman?" <em>Du</em>":""}</span>
          <span class="rank-calc">${w}</span>
        </span>
        <span class="rank-total">${u.total}<small>Gold</small></span>
      </li>`}).join(""),d=!n.tie&&l?"win":n.tie&&l?"tie":"lose";return`<div class="overlay end-overlay is-${d}">
    <div class="end-panel" role="dialog" aria-modal="true" aria-label="Spielende">
      ${d==="win"?'<div class="end-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>':""}
      <div class="end-emblem">${h(d==="lose"?"trophy":"crown")}</div>
      <h2 class="end-title">${s}</h2>
      <p class="end-sub">${c}</p>
      <ol class="ranking">${o}</ol>
      <p class="end-note">Jede offene Krone z\xE4hlt 3 Gold.</p>
      <div class="end-actions">
        <button class="btn btn-primary btn-xl btn-block" data-action="rematch">Revanche</button>
        <button class="btn btn-ghost btn-block" data-action="go-home">Zum Hauptmen\xFC</button>
      </div>
    </div>
  </div>`}function Jt(){let e=M.map(t=>{let n=le[t];return`<li class="rule-role">
      <span class="rule-role-ico">${h(re[t])}</span>
      <span><b>${m(t)}:</b> ${n.aria}</span>
    </li>`}).join("");return`<div class="backdrop" data-action="backdrop" data-kind="rules">
    <div class="sheet modal rules-modal" role="dialog" aria-modal="true" aria-label="Anleitung">
      <div class="sheet-head">
        <h2>Anleitung</h2>
        <button class="icon-btn" data-action="close-overlays" aria-label="Schlie\xDFen">${h("close")}</button>
      </div>
      <div class="rules-scroll">
        <h3>Ziel</h3>
        <p>Wer am Ende das meiste Gold hat, gewinnt. Jede Krone, die offen vor dir liegt, z\xE4hlt 3 Gold.</p>

        <h3>Material</h3>
        <p>22 Karten: 6 Dieb, 6 W\xE4chter, 6 H\xE4ndler und 4 Kronen.</p>
        <div class="rules-cards">
          <span>${h("dieb")} 6 Dieb</span><span>${h("waechter")} 6 W\xE4chter</span>
          <span>${h("haendler")} 6 H\xE4ndler</span><span>${h("crown")} 4 Krone</span>
        </div>

        <h3>Start</h3>
        <p>Jeder Spieler bekommt ${fe} Gold und 2 Handkarten. Der Rest ist der Nachziehstapel. In der App beginnst du als j\xFCngster Spieler.</p>

        <h3>So l\xE4uft eine Runde</h3>
        <ol>
          <li>Wer dran ist, legt eine Karte verdeckt in die Mitte und sagt laut, was sie sein soll: Dieb, W\xE4chter, H\xE4ndler oder Krone. L\xFCgen ist erlaubt.</li>
          <li>Danach ist der N\xE4chste dran: Er glaubt die Ansage und legt selbst eine Karte mit neuer Ansage \u2013 oder er zweifelt.</li>
        </ol>

        <h3>Wenn jemand zweifelt</h3>
        <p>Die zuletzt gelegte Karte wird aufgedeckt.</p>
        <ul>
          <li><b>Stimmte die Ansage:</b> Der Zweifler zahlt 2 Gold an den Ansagenden. Danach wirkt der Effekt der Karte.</li>
          <li><b>Stimmte sie nicht:</b> Der Ansagende zahlt 2 Gold an den Zweifler. Kein Effekt.</li>
        </ul>
        <p>Danach kommen alle Karten der Mitte beiseite. Wer den Zweifel verloren hat, beginnt die n\xE4chste Runde.</p>

        <h3>Zu hoch</h3>
        <p>Liegen ${L} Karten in der Mitte, muss gezweifelt werden.</p>

        <h3>Die Rollen</h3>
        <p>Der Effekt wirkt nur, wenn die Ansage stimmte:</p>
        <ul class="rule-roles">${e}</ul>

        <h3>Nachziehen</h3>
        <p>Wer keine Karte mehr auf der Hand hat, zieht 2 neue. Ist der Nachziehstapel leer, wird der Ablagestapel gemischt.</p>

        <h3>Ende</h3>
        <p>Das Spiel endet, sobald der Nachziehstapel leer ist und ein Spieler keine Karten mehr hat. Z\xE4hlt euer Gold \u2013 jede Krone davor z\xE4hlt 3 Gold. Die meisten gewinnen. Bei gleichem Stand gibt es einen Gleichstand.</p>

        <h3>Tipps f\xFCr die erste Partie</h3>
        <ul>
          <li>Krone ist die st\xE4rkste Ansage und darum die unglaubw\xFCrdigste.</li>
          <li>Ein W\xE4chter lohnt sich nur, wenn jemand zweifelt.</li>
          <li>Wer oft die Wahrheit sagt, wird sp\xE4ter geglaubt.</li>
        </ul>

        <div class="rules-note">
          <b>So setzt die App die Regeln um</b>
          <ul>
            <li>Gold darf ins Minus gehen, wenn jemand nicht genug hat. Es gibt keine Obergrenze.</li>
            <li>Hast du deine letzte Handkarte gelegt, ziehst du sofort 2 neue Karten. Ist der Nachziehstapel in diesem Moment leer, endet das Spiel.</li>
            <li>Ist der Nachziehstapel am Ende einer Runde (nach einem Zweifel) leer, werden die Karten der Ablage gemischt und zum neuen Nachziehstapel.</li>
            <li>Eine Krone z\xE4hlt nur, wenn die Ansage \u201EKrone\u201C angezweifelt wurde und gestimmt hat. Krone-Karten, die nur in der Mitte lagen, kommen beiseite.</li>
            <li>Bei Gleichstand teilen sich die Spieler mit dem h\xF6chsten Gesamtstand den Sieg.</li>
          </ul>
        </div>
      </div>
      <button class="btn btn-primary btn-block" data-action="close-overlays">Verstanden</button>
    </div>
  </div>`}function Yt(e){let t=e.settings,n=[1,2,3,4].map(r=>`<button class="seg-btn ${t.opponents===r?"active":""}" data-action="set-opponents" data-n="${r}">${r}</button>`).join(""),i=["leicht","mittel","schwer"].map(r=>`<button class="seg-btn ${t.difficulty===r?"active":""}" data-action="set-difficulty" data-d="${r}">${q[r].label}</button>`).join("");return`<label class="field">
      <span class="field-label">Dein Name</span>
      <input class="text-input" data-input="name" type="text" maxlength="14" autocomplete="off" spellcheck="false" value="${m(t.humanName)}" placeholder="Ron">
    </label>
    <div class="field">
      <span class="field-label">Sound</span>
      <div class="switch-row">
        <span class="switch-label">${h(t.sound?"soundOn":"soundOff")} T\xF6ne ${t.sound?"an":"aus"}</span>
        <button class="switch ${t.sound?"on":""}" data-action="toggle-sound" role="switch" aria-checked="${t.sound}" aria-label="Sound umschalten"><i></i></button>
      </div>
    </div>
    <div class="field">
      <span class="field-label">Vibration</span>
      <div class="switch-row">
        <span class="switch-label">${h("bolt")} Vibrieren ${t.vibration?"an":"aus"}</span>
        <button class="switch ${t.vibration?"on":""}" data-action="toggle-vibration" role="switch" aria-checked="${t.vibration}" aria-label="Vibration umschalten"><i></i></button>
      </div>
    </div>
    <div class="field">
      <span class="field-label">Computer-Gegner</span>
      <div class="segmented">${n}</div>
    </div>
    <div class="field">
      <span class="field-label">Schwierigkeit</span>
      <div class="segmented segmented-3">${i}</div>
      <span class="field-hint">${q[t.difficulty].desc}</span>
    </div>`}function Xt(e){let t=e.screen==="game";return`<div class="backdrop" data-action="backdrop" data-kind="settings">
    <div class="sheet modal settings-modal" role="dialog" aria-modal="true" aria-label="Einstellungen">
      <div class="sheet-head">
        <h2>Einstellungen</h2>
        <button class="icon-btn" data-action="close-overlays" aria-label="Schlie\xDFen">${h("close")}</button>
      </div>
      <div class="settings-scroll">
        ${Yt(e)}
        ${t?'<p class="field-hint">Name, Gegnerzahl und Schwierigkeit gelten ab der n\xE4chsten Partie. Sound und Vibration wirken sofort.</p>':""}
      </div>
      <button class="btn btn-primary btn-block" data-action="close-overlays">Fertig</button>
    </div>
  </div>`}function en(){return`<div class="backdrop" data-action="backdrop" data-kind="menu">
    <div class="sheet modal menu-modal" role="dialog" aria-modal="true" aria-label="Men\xFC">
      <div class="sheet-head">
        <h2>Men\xFC</h2>
        <button class="icon-btn" data-action="close-overlays" aria-label="Schlie\xDFen">${h("close")}</button>
      </div>
      <button class="btn btn-primary btn-block" data-action="close-overlays">Weiterspielen</button>
      <button class="btn btn-ghost btn-block" data-action="open-rules">${h("help")} Regeln &amp; Anleitung</button>
      <button class="btn btn-ghost btn-block" data-action="open-settings">${h("menu")} Einstellungen</button>
      <button class="btn btn-outline btn-block" data-action="new-game">Neues Spiel</button>
      <button class="btn btn-ghost btn-block" data-action="go-home">Zum Hauptmen\xFC</button>
      <p class="field-hint">Dein Spielstand wird automatisch auf diesem Ger\xE4t gespeichert. Im Hauptmen\xFC kannst du mit \u201EWeiterspielen\u201C zur\xFCckkehren.</p>
    </div>
  </div>`}function tn(e){let t=e.log.length?e.log.map(n=>`<li class="log-item log-${n.kind}"><span class="log-round">R${n.round}</span><span class="log-text">${m(n.text)}</span></li>`).join(""):'<li class="log-empty">Noch nichts passiert.</li>';return`<div class="backdrop" data-action="backdrop" data-kind="log">
    <div class="sheet modal log-modal" role="dialog" aria-modal="true" aria-label="Spielverlauf">
      <div class="sheet-head">
        <h2>Spielverlauf</h2>
        <button class="icon-btn" data-action="close-overlays" aria-label="Schlie\xDFen">${h("close")}</button>
      </div>
      <ol class="log-list" id="log-list">${t}</ol>
    </div>
  </div>`}function ct(e){if(e.ui.rulesOpen)return Jt(e);if(e.ui.settingsOpen)return Xt(e);if(e.ui.menuOpen)return en(e);if(e.ui.logOpen&&e.state)return tn(e.state);let t=e.state;if(e.screen==="game"&&t){if(e.reveal&&t.reveal)return Ft(e,t);if(t.phase==="over"&&t.result)return Ut(e,t);if(e.ui.sheetOpen&&e.ui.selectedCardId)return Qt(e,t)}return""}function dt(e){let t=e.settings;return`<div class="screen home">
    <div class="home-top">
      <button class="icon-btn" data-action="toggle-sound" aria-label="Sound umschalten">${h(t.sound?"soundOn":"soundOff")}</button>
    </div>
    <div class="home-hero">
      <div class="hero-fan" aria-hidden="true">
        <div class="hero-fan-card left">${W("Dieb")}</div>
        <div class="hero-fan-card mid">${J()}</div>
        <div class="hero-fan-card right">${W("Krone")}</div>
      </div>
      <h1 class="logo">Kronenklau</h1>
      <p class="tagline">Das Bluff-Kartenspiel um Gold, Krone und L\xFCgen</p>
    </div>
    <div class="home-menu">
      <button class="btn btn-primary btn-xl btn-block" data-action="nav-setup">Spiel starten</button>
      ${e.hasSave?`<button class="btn btn-gold btn-xl btn-block resume-btn" data-action="resume"><span>Weiterspielen</span><small>${m(e.saveInfo)}</small></button>`:""}
      <div class="home-row">
        <button class="btn btn-ghost" data-action="open-rules">${h("help")} Anleitung</button>
        <button class="btn btn-ghost" data-action="open-settings">${h("menu")} Einstellungen</button>
      </div>
      ${e.canInstall?`<button class="btn btn-outline btn-block" data-action="install">${h("install")} Als App installieren</button>`:""}
    </div>
    <p class="home-foot">L\xE4uft komplett offline auf deinem Ger\xE4t.</p>
  </div>`}function ut(e){let t=e.settings,n=e.ui.opponents&&e.ui.opponents.length?e.ui.opponents:G.slice(0,t.opponents).map(s=>s.id),i=[];for(let s=0;s<t.opponents;s++){let c=_(n[s])||G[s%G.length];i.push(`<li class="opp-item">
      <span class="avatar">${m(c.name[0])}</span>
      <span class="opp-item-text">
        <b>${m(c.name)} <em>\u2013 ${m(c.title)}</em></b>
        <small>${m(c.desc)}</small>
      </span>
    </li>`)}let r=[1,2,3,4].map(s=>`<button class="seg-btn ${t.opponents===s?"active":""}" data-action="set-opponents" data-n="${s}">${s}</button>`).join(""),l=["leicht","mittel","schwer"].map(s=>`<button class="seg-btn ${t.difficulty===s?"active":""}" data-action="set-difficulty" data-d="${s}">${q[s].label}</button>`).join("");return`<div class="screen setup">
    <header class="sub-header">
      <button class="icon-btn" data-action="nav-home" aria-label="Zur\xFCck">${h("back")}</button>
      <h2>Neues Spiel</h2>
      <span class="header-spacer"></span>
    </header>
    <div class="setup-scroll">
      <div class="panel form-panel">
        <label class="field">
          <span class="field-label">Dein Name</span>
          <input class="text-input" data-input="name" type="text" maxlength="14" autocomplete="off" spellcheck="false" value="${m(t.humanName)}" placeholder="Ron">
        </label>
        <div class="field">
          <span class="field-label">Computer-Gegner</span>
          <div class="segmented">${r}</div>
          <span class="field-hint">Insgesamt ${t.opponents+1} Spieler am Tisch</span>
        </div>
        <div class="field">
          <span class="field-label">Schwierigkeit</span>
          <div class="segmented segmented-3">${l}</div>
          <span class="field-hint">${q[t.difficulty].desc}</span>
        </div>
      </div>
      <div class="panel opp-panel">
        <h3 class="panel-title">Deine Gegner</h3>
        <ul class="opp-list">${i.join("")}</ul>
      </div>
    </div>
    <div class="setup-foot">
      <button class="btn btn-primary btn-xl btn-block" data-action="start-game">Spiel beginnen</button>
    </div>
  </div>`}function nn(e,t){if(e.center.length===0){let i=e.players[e.turn];return`<div class="table-empty">
      <div class="empty-slot">${h("cards")}</div>
      <p>Die Mitte ist leer.<br>${i.isHuman?"Du beginnst die Runde.":`${m(i.name)} beginnt die Runde.`}</p>
    </div>`}let n=[-5,4,-3,5,-2];return`<div class="center-row">${e.center.map((i,r)=>{let l=e.players[i.playerId];return`<div class="center-card ${r===e.center.length-1?"newest":""}" style="--rot:${n[r%n.length]}deg">
        <div class="mini-card">${J()}</div>
        <div class="claim-bubble claim-${i.claim}">
          ${h(re[i.claim])}<span>${m(i.claim)}</span>
        </div>
        <div class="center-owner">${l.isHuman?"Du":m(l.name)}</div>
      </div>`}).join("")}</div>`}function an(e){let t="";for(let n=0;n<L;n++)t+=`<span class="pip ${n<e.center.length?"on":""}"></span>`;return`<div class="pips" aria-hidden="true">${t}</div>`}function pt(e){let t=e.state,n=Y(t),i=n>=0?t.players[n]:null,r=t.players.filter(b=>!b.isHuman),l=t.players[t.turn],s=t.phase==="playing"&&t.turn===n,c=t.phase==="playing"&&t.center.length>=L,o=t.center[t.center.length-1],d=o?t.players[o.playerId]:null,p=r.map(b=>{let C=t.phase!=="over"&&t.turn===b.id,K=C&&t.phase==="playing",T=st(e,b);return`<div class="opp-chip ${C?"active":""} ${K?"thinking":""} ${T}" data-player="${b.id}">
        <div class="opp-top">
          <span class="avatar">${m(b.name[0]||"?")}</span>
          <span class="opp-name">${m(b.name)}</span>
        </div>
        <div class="opp-stats">
          <span class="stat gold">${h("coin")}<b>${b.gold}</b></span>
          <span class="stat crown">${h("crown")}<b>${b.crowns}</b></span>
          <span class="stat cards">${h("cards")}<b>${b.hand.length}</b></span>
        </div>
        ${b.crowns>0?`<div class="opp-crowns">${ot(b.crowns)}</div>`:""}
        ${C?'<span class="turn-flag">am Zug</span>':""}
      </div>`}).join(""),u;t.phase==="reveal"?u="Die Karte wird aufgedeckt \u2026":t.phase==="over"?u="Das Spiel ist beendet.":s?c?u="<b>Zu hoch!</b> 5 Karten liegen in der Mitte \u2013 du musst zweifeln.":o?u=`<b>Du bist dran.</b> Lege eine Karte oder zweifle ${d.isHuman?"die Ansage":`${m(d.name)} an`}.`:u="<b>Du bist dran.</b> Lege eine Karte mit einer Ansage.":u=`<b>${m(l.name)}</b> ist am Zug <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>`;let f=s&&!c,k=i&&i.hand.length?i.hand.map(b=>`<button class="hand-card ${e.ui.selectedCardId===b.id?"selected":""}" data-action="select-card" data-card="${b.id}" ${f?"":"disabled"} aria-label="Handkarte ${m(b.type)} \u2013 antippen zum Legen">
            ${W(b.type)}
          </button>`).join(""):'<div class="hand-empty">Keine Handkarten.</div>',w="";if(t.phase==="playing")if(s)if(o){let b=d.isHuman?"die Ansage":`<b>${m(d.name)}</b>`;w=`<button class="btn btn-danger btn-xl challenge-btn ${c?"pulse":""}" data-action="challenge">
          ${h("bolt")}<span class="challenge-main">Zweifeln!</span>
          <span class="challenge-sub">an ${b} \xB7 \u201E${m(o.claim)}\u201C</span>
        </button>`,c||(w+='<p class="action-hint">\u2026 oder tippe eine Handkarte an, um selbst zu legen.</p>')}else w='<p class="action-hint big">Tippe eine Handkarte an und w\xE4hle deine Ansage.</p>';else w=`<div class="action-waiting"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span> ${m(l.name)} \xFCberlegt \u2026</div>`;else t.phase==="reveal"&&(w='<div class="action-waiting">Karte wird aufgedeckt \u2026</div>');let ue=i?st(e,i):"";return`<div class="screen game">
    <header class="game-header">
      <div class="brand">${h("crown")}<span>Kronenklau</span></div>
      <div class="header-info">
        <span class="chip-small">Runde ${t.round}</span>
        <span class="chip-small">${t.deck.length} im Stapel</span>
      </div>
      <div class="header-actions">
        <button class="icon-btn" data-action="open-log" aria-label="Spielverlauf">${h("scroll")}</button>
        <button class="icon-btn" data-action="open-menu" aria-label="Men\xFC">${h("menu")}</button>
      </div>
    </header>

    <section class="opponents" data-count="${r.length}" aria-label="Gegner">
      ${p}
    </section>

    <section class="table-area">
      <div class="table-meta">
        <span class="pile-pill">${h("cards")} Stapel <b>${t.deck.length}</b></span>
        <span class="table-count">${t.center.length} / ${L} in der Mitte</span>
        <span class="pile-pill">Ablage <b>${t.discard.length}</b></span>
      </div>
      <div class="table-felt ${c?"is-forced":""}">
        <div class="felt-watermark" aria-hidden="true">${h("crown")}</div>
        ${nn(t,n)}
        ${an(t)}
      </div>
      <div class="status-bar ${c&&s?"is-warn":""}" aria-live="polite">${u}</div>
    </section>

    <section class="me-panel ${s?"my-turn":""}" aria-label="Dein Bereich">
      <div class="me-head">
        <div class="me-id">
          <span class="avatar me">${m((i?i.name[0]:"?")||"?")}</span>
          <div class="me-id-text">
            <div class="me-name">${m(i?i.name:"Du")} <span class="you-tag">Du</span></div>
            <div class="me-sub">${ot(i?i.crowns:0)}<span>${h("crown")} ${i?i.crowns:0} offen \xB7 z\xE4hlt ${(i?i.crowns:0)*V} Gold</span></div>
          </div>
        </div>
        <div class="me-gold ${ue}">${h("coin")}<b>${i?i.gold:0}</b><small>Gold</small></div>
      </div>
      <div class="hand ${s&&!c?"can-act":""}">${k}</div>
    </section>

    <div class="action-bar">${w}</div>
  </div>`}var a={screen:"home",state:null,settings:Ue(),ui:{selectedCardId:null,sheetOpen:!1,logOpen:!1,menuOpen:!1,rulesOpen:!1,settingsOpen:!1,returnToMenu:!1,opponents:[]},reveal:null,lastGold:{},gen:0,running:!1,revealResolve:null,aiTimer:null,flipTimer:null,verdictTimer:null,autoTimer:null,extraCoinTimer:null,hasSave:!1,saveInfo:"",canInstall:!1,deferredPrompt:null,isStandalone:!1,isIOS:!1,endAnnounced:null},E={app:null,overlay:null};function ht(e){return new Promise(t=>{a.aiTimer=setTimeout(t,e)})}function j(){return a.state?a.state.players.findIndex(e=>e.isHuman):-1}function rn(){let e=a.state;return!!(e&&e.phase==="playing"&&e.turn===j())}function se(){tt(a.settings.sound),nt(a.settings.vibration)}function Le(e){a.lastGold=e?Object.fromEntries(e.players.map(t=>[t.id,t.gold])):{}}function $e(){a.settings=R(a.settings),F(a.settings)}function xe(e){let t=G.map(n=>n.id);for(let n=t.length-1;n>0;n--){let i=Math.floor(Math.random()*(n+1));[t[n],t[i]]=[t[i],t[n]]}return t.slice(0,Math.min(4,Math.max(1,e)))}function H(){let e=be();if(a.hasSave=!!(e&&e.phase!=="over"),a.hasSave){let t=e.players[e.turn];a.saveInfo=`Runde ${e.round} \xB7 ${e.players.length} Spieler \xB7 ${t.isHuman?"du bist dran":`${t.name} ist dran`}`}else a.saveInfo=""}function sn(){clearTimeout(a.aiTimer),clearTimeout(a.flipTimer),clearTimeout(a.verdictTimer),clearTimeout(a.autoTimer),clearTimeout(a.extraCoinTimer)}function Se(){a.gen+=1,a.running=!1;let e=a.revealResolve;a.revealResolve=null,a.reveal=null,sn(),e&&e(),a.ui.sheetOpen=!1,a.ui.selectedCardId=null,a.ui.logOpen=!1,a.ui.menuOpen=!1,a.ui.rulesOpen=!1,a.ui.settingsOpen=!1,a.ui.returnToMenu=!1}function y(){if(!E.app)return;a.screen==="home"?E.app.innerHTML=dt(a):a.screen==="setup"?E.app.innerHTML=ut(a):a.state&&(E.app.innerHTML=pt(a)),E.overlay.innerHTML=ct(a);let e=document.getElementById("log-list");e&&(e.scrollTop=e.scrollHeight,requestAnimationFrame(()=>{e.scrollTop=e.scrollHeight})),a.screen==="game"&&a.state&&a.state.phase==="playing"&&Le(a.state),document.body.dataset.screen=a.screen}function we(){Se(),$e(),se();let e=a.settings;(!a.ui.opponents||a.ui.opponents.length!==e.opponents)&&(a.ui.opponents=xe(e.opponents));let t=[{name:e.humanName,isHuman:!0}];for(let n=0;n<e.opponents;n++){let i=_(a.ui.opponents[n])||G[n%G.length];t.push({name:i.name,characterId:i.id,difficulty:e.difficulty})}a.state=je({players:t,rng:Math.random}),a.screen="game",a.endAnnounced=null,Le(a.state),N(a.state),H(),I(),g.card(),y(),de()}function on(){let e=be();if(!e){H(),y();return}Se(),a.state=e,a.screen="game",a.endAnnounced=null,a.ui.opponents=e.players.filter(t=>!t.isHuman).map(t=>t.characterId||""),Le(e),I(),y(),de()}function cn(){Se(),a.screen="home",a.state=null,H(),g.click(),y()}function dn(e,t,n){if(n.type==="challenge"&&te(e,t)){ae(e,t),g.click(),D(8);return}if(n.type==="play"&&ne(e,t))try{ie(e,t,n.cardId,n.claim,Math.random),g.card();return}catch{}if(te(e,t))ae(e,t);else if(ne(e,t)){let i=e.players[t];ie(e,t,i.hand[0].id,i.hand[0].type,Math.random)}}function un(e){let t=e.players[e.turn];return(t.difficulty==="leicht"?700:t.difficulty==="schwer"?1e3:820)+Math.random()*420+(e.center.length===0?260:0)}function oe(){let e=a.revealResolve;e&&(a.revealResolve=null,clearTimeout(a.autoTimer),clearTimeout(a.flipTimer),clearTimeout(a.verdictTimer),clearTimeout(a.extraCoinTimer),e())}function pn(e,t){return new Promise(n=>{let i=e.reveal,r=j(),l=r>=0&&i.challengerId!==r&&i.claimantId!==r;a.reveal={auto:l},a.revealResolve=n,y(),clearTimeout(a.flipTimer),clearTimeout(a.verdictTimer),clearTimeout(a.autoTimer),a.flipTimer=setTimeout(()=>{if(a.gen!==t)return;let s=document.getElementById("flip-card");s&&s.classList.add("is-flipped"),g.flip(),D(18)},430),a.verdictTimer=setTimeout(()=>{a.gen===t&&(i.truthful?(g.truth(),a.extraCoinTimer=setTimeout(()=>{a.gen===t&&g.coin()},260)):g.lie(),D(i.truthful?[30,40,40]:[110]))},1020),l&&(a.autoTimer=setTimeout(()=>{a.revealResolve===n&&oe()},5e3))})}async function de(){if(a.running)return;a.running=!0;let e=a.gen;try{for(;a.gen===e&&a.screen==="game"&&a.state;){let t=a.state;if(t.phase==="over"){if(Je(),H(),a.endAnnounced!==t){a.endAnnounced=t;let r=j(),l=r>=0&&t.result&&t.result.winnerIds.includes(r);g[l?"win":"lose"](),D(l?[40,60,40,60,140]:[180])}y();return}if(t.phase==="reveal"){if(await pn(t,e),a.gen!==e)return;Ve(t,Math.random),a.reveal=null,N(t);continue}if(t.players[t.turn].isHuman){y();return}if(y(),await ht(un(t)),a.gen!==e)return;if(a.state!==t||t.phase!=="playing")continue;let i;try{i=Qe(t,t.turn,{rng:Math.random})}catch{i={type:"challenge"}}dn(t,t.turn,i),N(t),y(),await ht(160)}}finally{a.gen===e&&(a.running=!1)}}function ce(){a.ui.sheetOpen=!1,a.ui.selectedCardId=null,y()}function hn(e){let t=a.state,n=j();if(!t||n<0)return;let i=a.ui.selectedCardId;if(!(ne(t,n)&&M.includes(e)&&t.players[n].hand.some(l=>l.id===i))){ce();return}I(),ie(t,n,i,e,Math.random),g.card(),D(14),a.ui.sheetOpen=!1,a.ui.selectedCardId=null,N(t),H(),y(),de()}function fn(){let e=a.state,t=j();!e||t<0||!te(e,t)||(I(),ae(e,t),g.click(),D(12),a.ui.sheetOpen=!1,a.ui.selectedCardId=null,N(e),y(),de())}function Me(){a.ui.rulesOpen=!1,a.ui.settingsOpen=!1,a.ui.menuOpen=!1,a.ui.logOpen=!1,a.ui.returnToMenu&&(a.ui.returnToMenu=!1,a.ui.menuOpen=!0),g.click(),y()}var mn={"nav-setup":()=>{a.ui.opponents=xe(a.settings.opponents),a.screen="setup",g.click(),y()},"nav-home":()=>{a.screen="home",H(),g.click(),y()},"start-game":()=>{g.click(),we()},resume:()=>{g.click(),on()},rematch:()=>{g.click(),we()},"new-game":()=>{g.click(),we()},"go-home":()=>{cn()},"set-opponents":e=>{let t=Number(e.dataset.n);[1,2,3,4].includes(t)&&(a.settings.opponents=t,F(R(a.settings)),a.ui.opponents=xe(t),g.click(),y())},"set-difficulty":e=>{let t=e.dataset.d;["leicht","mittel","schwer"].includes(t)&&(a.settings.difficulty=t,F(R(a.settings)),g.click(),y())},"toggle-sound":()=>{a.settings.sound=!a.settings.sound,$e(),se(),a.settings.sound&&g.click(),y()},"toggle-vibration":()=>{a.settings.vibration=!a.settings.vibration,$e(),se(),D(25),y()},"open-rules":()=>{a.ui.returnToMenu=a.ui.menuOpen,a.ui.rulesOpen=!0,a.ui.menuOpen=!1,a.ui.settingsOpen=!1,a.ui.logOpen=!1,g.click(),y()},"open-settings":()=>{a.ui.returnToMenu=a.ui.menuOpen,a.ui.settingsOpen=!0,a.ui.menuOpen=!1,a.ui.rulesOpen=!1,a.ui.logOpen=!1,g.click(),y()},"open-menu":()=>{a.ui.menuOpen=!0,a.ui.returnToMenu=!1,g.click(),y()},"open-log":()=>{a.ui.logOpen=!0,g.click(),y()},"close-overlays":()=>Me(),backdrop:(e,t)=>{if(t.target!==e)return;e.dataset.kind==="sheet"?ce():Me()},"reveal-backdrop":(e,t)=>{t.target===e&&oe()},"select-card":e=>{!rn()||!a.state.players[j()].hand.some(n=>n.id===e.dataset.card)||(a.ui.selectedCardId=e.dataset.card,a.ui.sheetOpen=!0,g.click(),y())},"close-sheet":()=>{g.click(),ce()},"choose-claim":e=>hn(e.dataset.claim),challenge:()=>fn(),"reveal-continue":()=>{g.click(),oe()},install:async()=>{let e=a.deferredPrompt;if(e){a.deferredPrompt=null,a.canInstall=!1;try{e.prompt(),await e.userChoice}catch{}y()}}};function gn(){document.addEventListener("click",e=>{let t=e.target.closest("[data-action]");if(!t)return;let n=mn[t.dataset.action];n&&n(t,e)}),document.addEventListener("input",e=>{let t=e.target.closest('[data-input="name"]');t&&(a.settings.humanName=t.value.slice(0,14),F({...a.settings,humanName:t.value.trim()||"Ron"}))}),document.addEventListener("change",e=>{let t=e.target.closest('[data-input="name"]');t&&(a.settings.humanName=t.value.trim().slice(0,14)||"Ron")}),document.addEventListener("keydown",e=>{e.key==="Escape"&&(a.ui.sheetOpen?ce():a.reveal&&a.revealResolve&&!a.reveal.auto?oe():(a.ui.rulesOpen||a.ui.settingsOpen||a.ui.menuOpen||a.ui.logOpen)&&Me())}),document.addEventListener("pointerdown",()=>I(),{once:!0,passive:!0})}function yn(){let e=navigator.userAgent||"";a.isIOS=/iPad|iPhone|iPod/.test(e)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1,a.isStandalone=window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===!0,"serviceWorker"in navigator&&document.querySelector('meta[name="kk-pwa"]')&&window.addEventListener("load",()=>{navigator.serviceWorker.register("./sw.js").catch(()=>{})}),window.addEventListener("beforeinstallprompt",t=>{t.preventDefault(),a.deferredPrompt=t,a.canInstall=!0,a.screen==="home"&&y()}),window.addEventListener("appinstalled",()=>{a.deferredPrompt=null,a.canInstall=!1,y()})}function ft(){E.app=document.getElementById("app"),E.overlay=document.getElementById("overlay-root"),se(),H(),gn(),yn(),y()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ft):ft();})();
