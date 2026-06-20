import { useEffect,useRef,useState } from 'react';
import { AnimatePresence,motion } from 'framer-motion';
import { ArrowLeft,Heart,Lightbulb,RotateCcw,Star,X } from 'lucide-react';
import { worlds } from '../data/worlds';
import { questions } from '../data/questions';
import { useGameStore } from '../store/gameStore';
import { tone } from '../lib/sound';
type AngleShot={id:number;started:number;hit:boolean;aim:number;target:number};
type TrianglePulse={id:number;started:number;hit:boolean};
type BubbleShot={id:number;started:number;hit:boolean;color:string;targetIndex:number};
function Scene({world,step,correct,total,shot,trianglePulse,bubbleShot}:{world:number;step:number;correct:number;total:number;shot:AngleShot|null;trianglePulse:TrianglePulse|null;bubbleShot:BubbleShot|null}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const c=ref.current;if(!c)return;
    const dpr=Math.min(devicePixelRatio,2),w=c.clientWidth,h=c.clientHeight;
    c.width=w*dpr;c.height=h*dpr;
    const x=c.getContext('2d')!;x.scale(dpr,dpr);
    let frame=0;
    function draw(now:number){
      x.clearRect(0,0,w,h);
      const hue=(world*29)%360;
      const sky=x.createLinearGradient(0,0,0,h);sky.addColorStop(0,world===2?'#9f8af0':`hsl(${hue} 65% 75%)`);sky.addColorStop(1,world===2?'#f6d9e3':`hsl(${hue+45} 58% 95%)`);
      x.fillStyle=sky;x.fillRect(0,0,w,h);
      x.globalAlpha=.18;for(let i=0;i<12;i++){x.beginPath();x.arc((i*83+step*17+now*.008*(i%3+1))%(w+30)-15,30+(i*47)%h,8+(i%4)*7,0,Math.PI*2);x.fillStyle='#fff';x.fill()}x.globalAlpha=1;
      const ground=h-48;x.fillStyle=world===2?'#5d5683':'rgba(31,47,55,.16)';x.fillRect(0,ground,w,48);
      x.strokeStyle='rgba(255,255,255,.72)';x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(w*.12,ground+4);x.quadraticCurveTo(w*.48,ground-80,w*.84,ground-120);x.stroke();
      const progress=total<=1?1:step/(total-1);
      if(world===2){
        const pulse=Math.sin(now/350)*4;
        x.shadowColor='#fff0aa';x.shadowBlur=18+pulse;x.font=`${Math.min(112,w/4)}px serif`;x.textAlign='center';x.fillText('🏰',w*.82,ground-66+pulse*.2);x.shadowBlur=0;
        x.font='46px serif';x.fillText('🏇',w*(.14+progress*.5),ground-8-progress*70);
        x.font='25px serif';for(let i=0;i<3;i++)x.fillText('✨',w*(.33+i*.14),ground-52-i*16+Math.sin(now/280+i)*7);
        x.fillStyle='rgba(42,32,90,.72)';x.fillRect(17,45,145,30);x.fillStyle='#fff';x.font='800 12px system-ui';x.textAlign='left';x.fillText('CASTLE POWER',29,64);x.fillStyle='#f6cd55';x.fillRect(117,54,34+correct*10,8);
      }else if(world===3){
        const pulse=Math.sin(now/240);
        x.fillStyle='rgba(21,42,46,.42)';x.fillRect(0,ground-5,w,53);
        x.shadowColor=pulse>0?'#8affcf':'#4fb7ff';x.shadowBlur=22+pulse*7;x.font=`${Math.min(108,w/4)}px serif`;x.textAlign='center';x.fillText('🔐',w*.81,ground-73);x.shadowBlur=0;
        x.font='43px serif';x.fillText('🥷',w*(.14+progress*.5),ground-9-progress*70);
        x.strokeStyle='#8affcf';x.lineWidth=2;x.globalAlpha=.45+.2*pulse;for(let i=0;i<4;i++){x.beginPath();x.moveTo(w*.32+i*35,ground-23-i*14);x.lineTo(w*.67+i*15,ground-86-i*5);x.stroke()}x.globalAlpha=1;
        x.fillStyle='rgba(10,34,38,.78)';x.fillRect(17,45,160,31);x.fillStyle='#8affcf';x.font='800 12px system-ui';x.textAlign='left';x.fillText('SECURITY LEVEL',29,65);x.fillStyle='#ffcb5c';x.fillRect(133,55,26+step*12,7);
      }else if(world===4){
        const drift=Math.sin(now/520)*16,hover=Math.cos(now/360)*7;
        x.fillStyle='rgba(31,72,75,.34)';x.fillRect(0,ground-4,w,52);
        x.font='45px serif';x.textAlign='center';x.fillText('🏹',w*(.13+progress*.5),ground-10-progress*68);
        const tx=w*.81+drift,ty=ground-91+hover;
        x.strokeStyle='#ff756d';x.lineWidth=5;for(let ring=0;ring<3;ring++){x.beginPath();x.arc(tx,ty,24-ring*8,0,Math.PI*2);x.stroke()}x.fillStyle='#ffe06c';x.beginPath();x.arc(tx,ty,4,0,Math.PI*2);x.fill();
        x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=1;x.beginPath();x.moveTo(tx-35,ty);x.lineTo(tx+35,ty);x.moveTo(tx,ty-35);x.lineTo(tx,ty+35);x.stroke();
        x.font='28px serif';x.fillText('🎯',tx,ty+9);
        if(shot){
          const flight=Math.min(1,(now-shot.started)/620),ease=1-Math.pow(1-flight,3);
          const sx=w*(.13+progress*.5)+18,sy=ground-32-progress*68;
          const missOffset=shot.hit?0:Math.sign(shot.aim-shot.target||1)*Math.min(120,28+Math.abs(shot.aim-shot.target)*1.15);
          const ex=tx+missOffset,ey=ty+(shot.hit?0:Math.min(72,18+Math.abs(shot.aim-shot.target)*.65));
          const ax=sx+(ex-sx)*ease,ay=sy+(ey-sy)*ease-Math.sin(Math.PI*flight)*24;
          x.strokeStyle=shot.hit?'#ffe06c':'#ff8a80';x.lineWidth=3;x.globalAlpha=.75;x.beginPath();x.moveTo(sx,sy);x.quadraticCurveTo((sx+ax)/2,Math.min(sy,ay)-24,ax,ay);x.stroke();x.globalAlpha=1;
          x.font='25px serif';x.fillText('➶',ax,ay+7);
          if(flight>.82){
            const impact=(flight-.82)/.18;x.globalAlpha=1-impact*.55;x.strokeStyle=shot.hit?'#fff39a':'#ff938b';x.lineWidth=4;for(let ring=0;ring<3;ring++){x.beginPath();x.arc(ex,ey,8+impact*(18+ring*9),0,Math.PI*2);x.stroke()}x.globalAlpha=1;
            x.fillStyle=shot.hit?'#fff39a':'#ffd1cc';x.font='900 14px system-ui';x.fillText(shot.hit?'BULLSEYE! +100':'MISS!',ex,ey-35);
          }
        }
        x.fillStyle='rgba(19,63,65,.78)';x.fillRect(17,45,157,31);x.fillStyle='#a5ffcf';x.font='800 12px system-ui';x.textAlign='left';x.fillText('WIND: CALM',29,65);x.fillStyle='#ffe06c';x.fillRect(119,55,39+correct*8,7);
      }else if(world===5){
        const playerX=w*.2,enemyX=w*.8,bob=Math.sin(now/260)*7;
        x.fillStyle='#171838';x.fillRect(0,ground-8,w,56);x.strokeStyle='#56518f';x.lineWidth=2;for(let gx=0;gx<w;gx+=42){x.beginPath();x.moveTo(gx,ground-8);x.lineTo(gx-20,h);x.stroke()}
        x.shadowColor='#7ef5ff';x.shadowBlur=18;x.font='58px serif';x.textAlign='center';x.fillText('🛡️',playerX,ground-72+bob*.2);x.shadowBlur=0;x.font='38px serif';x.fillText('🧙🏽‍♀️',playerX,ground-35+bob*.2);
        x.shadowColor='#ff668f';x.shadowBlur=20;x.font='65px serif';x.fillText(step===0?'☄️':step===1?'👾':'🐉',enemyX,ground-72-bob);x.shadowBlur=0;
        x.strokeStyle='rgba(126,245,255,.5)';x.lineWidth=4;x.beginPath();x.arc(playerX,ground-70,57+Math.sin(now/190)*3,-Math.PI*.7,Math.PI*.7);x.stroke();
        if(trianglePulse){const travel=Math.min(1,(now-trianglePulse.started)/620),ease=1-Math.pow(1-travel,3),px=playerX+(enemyX-playerX)*ease,py=ground-76-Math.sin(Math.PI*travel)*55;x.strokeStyle=trianglePulse.hit?'#ffe76e':'#ff6f8f';x.lineWidth=5;x.beginPath();x.moveTo(playerX+30,ground-73);x.quadraticCurveTo(w*.5,ground-160,px,py);x.stroke();x.fillStyle=trianglePulse.hit?'#ffe76e':'#ff6f8f';x.beginPath();x.moveTo(px,py-14);x.lineTo(px-13,py+10);x.lineTo(px+13,py+10);x.closePath();x.fill();if(travel>.84){const blast=(travel-.84)/.16;x.globalAlpha=1-blast*.5;x.strokeStyle=trianglePulse.hit?'#fff6a0':'#ff91ac';for(let r=0;r<3;r++){x.beginPath();x.arc(enemyX,ground-75-bob,12+blast*(18+r*11),0,Math.PI*2);x.stroke()}x.globalAlpha=1;x.fillStyle='#fff';x.font='900 14px system-ui';x.fillText(trianglePulse.hit?'CRITICAL HIT!':'SHIELD DAMAGED!',w*.5,ground-150)}}
        x.fillStyle='rgba(18,18,55,.88)';x.fillRect(17,45,190,34);x.fillStyle='#8ef4ff';x.font='800 10px system-ui';x.textAlign='left';x.fillText('PLAYER SHIELD',28,59);x.fillStyle='#4f486f';x.fillRect(28,65,72,6);x.fillStyle='#77edcf';x.fillRect(28,65,72,6);x.fillStyle='#ff8aa7';x.fillText(`ENEMY WAVE ${step+1}/3`,118,59);x.fillStyle='#4f486f';x.fillRect(118,65,72,6);x.fillStyle='#ff6f8f';x.fillRect(118,65,Math.max(12,72-correct*20),6);
      }else if(world===6){
        x.fillStyle='#173c53';x.fillRect(0,ground-7,w,55);x.font='48px serif';x.textAlign='center';x.fillText('🔬',w*.12,ground-24);x.fillText('⚗️',w*.86,ground-26);
        const bubblePositions=Array.from({length:9},(_,i)=>({x:w*(.28+(i%3)*.19)+Math.sin(now/420+i)*12,y:70+Math.floor(i/3)*62+Math.cos(now/350+i)*8,r:18+(i%3)*4,color:['#59d9ff','#a978ff','#ff8ab3','#ffb45e','#70e3a5'][i%5]}));
        for(const bubble of bubblePositions){x.globalAlpha=.72;x.fillStyle=bubble.color;x.beginPath();x.arc(bubble.x,bubble.y,bubble.r,0,Math.PI*2);x.fill();x.globalAlpha=.7;x.strokeStyle='#fff';x.lineWidth=2;x.stroke();x.globalAlpha=1;x.fillStyle='#fff';x.beginPath();x.arc(bubble.x-bubble.r*.3,bubble.y-bubble.r*.35,3,0,Math.PI*2);x.fill()}
        x.font='43px serif';x.fillText('🔫',w*.16,ground-18);
        if(bubbleShot){const target=bubblePositions[bubbleShot.targetIndex%bubblePositions.length],travel=Math.min(1,(now-bubbleShot.started)/570),ease=1-Math.pow(1-travel,3),sx=w*.19,sy=ground-47,px=sx+(target.x-sx)*ease,py=sy+(target.y-sy)*ease;x.fillStyle=bubbleShot.color;x.shadowColor=bubbleShot.color;x.shadowBlur=17;x.beginPath();x.arc(px,py,10,0,Math.PI*2);x.fill();x.shadowBlur=0;if(travel>.82){const pop=(travel-.82)/.18;x.strokeStyle=bubbleShot.hit?'#fff7a0':'#ff8da8';x.lineWidth=4;for(let ring=0;ring<3;ring++){x.beginPath();x.arc(target.x,target.y,8+pop*(15+ring*9),0,Math.PI*2);x.stroke()}x.fillStyle='#fff';x.font='900 14px system-ui';x.fillText(bubbleShot.hit?'POP! +100':'WRONG BUBBLE!',w*.5,ground-138)}}
        x.fillStyle='rgba(13,50,70,.86)';x.fillRect(17,45,176,31);x.fillStyle='#a9eeff';x.font='800 11px system-ui';x.textAlign='left';x.fillText(`BUBBLES POPPED ${correct}/${total}`,29,65);
      }else if(world===7){
        x.fillStyle='#152738';x.fillRect(0,ground-7,w,55);const scanX=(now*.08)%(w+120)-60;
        x.fillStyle='rgba(92,205,255,.09)';x.beginPath();x.moveTo(scanX,40);x.lineTo(scanX-90,ground);x.lineTo(scanX+90,ground);x.closePath();x.fill();
        x.font='50px serif';x.textAlign='center';x.fillText('🕵🏽',w*.16,ground-28+Math.sin(now/270)*3);x.fillText('🗂️',w*.83,ground-32);
        const boardX=w*.57,boardY=87;x.fillStyle='#5f432f';x.fillRect(boardX-110,boardY-28,220,145);x.strokeStyle='#c09b73';x.lineWidth=5;x.strokeRect(boardX-110,boardY-28,220,145);
        const pins=[[boardX-75,boardY],[boardX+58,boardY+8],[boardX-35,boardY+72],[boardX+72,boardY+82]];x.strokeStyle='#e76d72';x.lineWidth=2;x.beginPath();pins.forEach((pin,i)=>i?x.lineTo(pin[0],pin[1]):x.moveTo(pin[0],pin[1]));x.stroke();for(const [px,py] of pins){x.fillStyle='#f3e6c9';x.fillRect(px-20,py-14,40,28);x.fillStyle='#e95462';x.beginPath();x.arc(px,py-12,4,0,Math.PI*2);x.fill()}
        x.font='41px serif';x.fillText('🔎',scanX,ground-96);
        x.fillStyle='rgba(11,30,46,.88)';x.fillRect(17,45,180,31);x.fillStyle='#a9e8ff';x.font='800 11px system-ui';x.textAlign='left';x.fillText(`CASE FILES SOLVED ${correct}/${total}`,29,65);
      }else if(world===8){
        x.fillStyle='#17173c';x.fillRect(0,ground-7,w,55);const pulse=(Math.sin(now/240)+1)/2;
        const leftX=w*.31,rightX=w*.69,cy=ground-93;x.strokeStyle='#77e7ff';x.lineWidth=7;x.shadowColor='#77e7ff';x.shadowBlur=14;x.beginPath();x.moveTo(leftX-60,cy+48);x.lineTo(leftX,cy-54);x.lineTo(leftX+64,cy+48);x.closePath();x.stroke();x.strokeStyle='#c08aff';x.shadowColor='#c08aff';x.beginPath();x.moveTo(rightX-60,cy+48);x.lineTo(rightX,cy-54);x.lineTo(rightX+64,cy+48);x.closePath();x.stroke();x.shadowBlur=0;
        x.strokeStyle=`rgba(255,226,104,${.25+pulse*.65})`;x.lineWidth=3;for(let i=0;i<3;i++){x.beginPath();x.moveTo(leftX+28,cy-28+i*34);x.lineTo(rightX-28,cy-28+i*34);x.stroke()}
        x.font='29px serif';x.textAlign='center';x.fillText('⚔️',w*.5,cy+10);x.font='28px serif';x.fillText('🛡️',leftX,ground-18);x.fillText('🛡️',rightX,ground-18);
        x.fillStyle='rgba(15,15,51,.88)';x.fillRect(17,45,187,31);x.fillStyle='#a9efff';x.font='800 11px system-ui';x.textAlign='left';x.fillText(`MATCHES LOCKED ${correct}/${total}`,29,65);
      }else if(world===9){
        x.fillStyle='#173a3b';x.fillRect(0,ground-7,w,55);x.strokeStyle='rgba(132,237,213,.12)';x.lineWidth=1;for(let gx=0;gx<w;gx+=35){x.beginPath();x.moveTo(gx,38);x.lineTo(gx,ground);x.stroke()}for(let gy=38;gy<ground;gy+=35){x.beginPath();x.moveTo(0,gy);x.lineTo(w,gy);x.stroke()}
        const cx=w*.68,cy=ground-105,arc=Math.sin(now/500)*.25;x.strokeStyle='#7ff0d1';x.lineWidth=6;x.shadowColor='#7ff0d1';x.shadowBlur=12;x.beginPath();x.moveTo(cx-78,cy+52);x.lineTo(cx,cy-68);x.lineTo(cx+84,cy+52);x.closePath();x.stroke();x.shadowBlur=0;
        x.strokeStyle='#ffe071';x.lineWidth=3;x.beginPath();x.arc(cx-78,cy+52,112,-1.05+arc,-.15+arc);x.stroke();x.font='46px serif';x.textAlign='center';x.fillText('🧭',w*.22,ground-54+Math.sin(now/260)*3);x.font='33px serif';x.fillText('📏',w*.36,ground-28);x.fillText('✏️',w*.48,ground-30);
        x.fillStyle='rgba(13,53,53,.88)';x.fillRect(17,45,191,31);x.fillStyle='#abf5e2';x.font='800 11px system-ui';x.textAlign='left';x.fillText(`BUILDS COMPLETED ${correct}/${total}`,29,65);
      }else if(world===10){
        x.fillStyle='#3d2e32';x.fillRect(0,ground-7,w,55);const beltY=ground-58,offset=(now*.08)%46;
        x.fillStyle='#25232d';x.fillRect(0,beltY,w,35);x.strokeStyle='#8f7370';x.lineWidth=5;x.beginPath();x.moveTo(0,beltY);x.lineTo(w,beltY);x.moveTo(0,beltY+35);x.lineTo(w,beltY+35);x.stroke();x.fillStyle='#bc8b55';for(let bx=-46+offset;bx<w;bx+=46)x.fillRect(bx,beltY+7,30,20);
        x.font='61px serif';x.textAlign='center';x.fillText('🏭',w*.78,ground-112);x.font='43px serif';x.fillText('⚙️',w*.63,ground-58+Math.sin(now/250)*4);x.fillText('⚙️',w*.89,ground-62-Math.sin(now/250)*4);
        x.fillStyle='#e4a65c';x.font='900 17px system-ui';for(let box=0;box<3;box++)x.fillText(['x','+','3'][box],((now*.08+box*w*.28)%(w+100))-50,beltY+27);
        x.globalAlpha=.24;x.fillStyle='#fff';for(let smoke=0;smoke<4;smoke++){x.beginPath();x.arc(w*.79+Math.sin(now/600+smoke)*18,65+smoke*27-(now*.02)%40,12+smoke*4,0,Math.PI*2);x.fill()}x.globalAlpha=1;
        x.fillStyle='rgba(48,34,42,.9)';x.fillRect(17,45,194,31);x.fillStyle='#ffd291';x.font='800 11px system-ui';x.textAlign='left';x.fillText(`ORDERS COMPLETED ${correct}/${total}`,29,65);
      }else if(world===11){
        const pulse=(Math.sin(now/250)+1)/2,launchX=w*.18,portalX=w*.78,portalY=ground-112;
        x.fillStyle='#080b28';x.fillRect(0,ground-7,w,55);
        x.globalAlpha=.62;x.fillStyle='#fff';for(let star=0;star<42;star++){const sx=(star*73+now*.02*(star%4+1))%(w+20)-10,sy=42+(star*41)%(ground-80);x.fillRect(sx,sy,star%5===0?2:1,star%5===0?2:1)}x.globalAlpha=1;
        const padY=ground-24;x.strokeStyle='#6ee7ff';x.lineWidth=4;x.beginPath();x.moveTo(w*.08,padY);x.lineTo(w*.34,padY);x.stroke();x.fillStyle='rgba(116,102,255,.25)';x.fillRect(w*.08,padY-10,w*.26,18);
        x.strokeStyle=`rgba(255,219,92,${.25+pulse*.45})`;x.lineWidth=3;for(let lane=0;lane<4;lane++){x.beginPath();x.moveTo(w*.28+lane*18,ground-35-lane*13);x.quadraticCurveTo(w*.53,ground-150-lane*10,portalX,portalY-lane*4);x.stroke()}
        const grad=x.createRadialGradient(portalX,portalY,12,portalX,portalY,72);grad.addColorStop(0,'#fff7a3');grad.addColorStop(.38,'#62e9ff');grad.addColorStop(1,'rgba(99,75,255,.2)');x.fillStyle=grad;x.beginPath();x.arc(portalX,portalY,67+pulse*4,0,Math.PI*2);x.fill();
        x.strokeStyle='#ffd75e';x.lineWidth=4;for(let ring=0;ring<3;ring++){x.globalAlpha=.45+pulse*.35;x.beginPath();x.ellipse(portalX,portalY,38+ring*14+pulse*4,18+ring*8,now/900+ring*.55,0,Math.PI*2);x.stroke()}x.globalAlpha=1;
        x.font='52px serif';x.textAlign='center';x.fillText('🚀',launchX,ground-35+Math.sin(now/310)*4);
        x.fillStyle='rgba(10,13,47,.9)';x.fillRect(17,45,184,31);x.fillStyle='#bdeeff';x.font='800 11px system-ui';x.textAlign='left';x.fillText(`LAUNCH ENERGY ${correct}/${total}`,29,65);x.fillStyle='#ffd75e';x.fillRect(151,55,18+correct*28,7);
      }else{
        x.font=`${Math.min(86,w/5)}px serif`;x.textAlign='center';x.fillText(worlds[world-1].icon,w*.82,ground-72);
        x.font='44px serif';x.fillText('🧗🏽',w*(.14+progress*.52),ground-10-progress*74);
      }
      x.fillStyle='#fff';x.font='700 16px system-ui';x.textAlign='center';x.fillText(`MISSION ${step+1} / ${total}  •  SCORE ${correct*100}`,w/2,29);
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
    return()=>cancelAnimationFrame(frame);
  },[world,step,correct,total,shot,trianglePulse,bubbleShot]);
  return <canvas className="game-canvas" ref={ref}/>;
}

function NumberLine({start,move,min,max,picked,onChoose}:{start:number;move:number;min:number;max:number;picked:number|null;onChoose:(value:number)=>void}){
  const values=Array.from({length:max-min+1},(_,i)=>min+i);
  return <div className="number-line-game" aria-label={`Number line from ${min} to ${max}`}>
    <div className="journey-instruction"><span className="start-chip">Start {start}</span><b>{move>0?`Move ${move} right`:`Move ${Math.abs(move)} left`} →</b></div>
    <div className="number-track">
      {values.map(value=><button key={value} className={`${value===start?'start':''} ${picked===value?'selected':''}`} disabled={picked!==null} onClick={()=>onChoose(value)} aria-label={`Land on ${value}`}><i/>{value===start&&<span>START</span>}<strong>{value}</strong></button>)}
    </div>
    <small>Tap the point where the explorer lands</small>
  </div>;
}

function FractionBuilder({targetNumerator,targetDenominator,buildDenominator,filled,locked,onFill,onClaim}:{targetNumerator:number;targetDenominator:number;buildDenominator:number;filled:number;locked:boolean;onFill:(value:number)=>void;onClaim:()=>void}){
  return <div className="fraction-forge">
    <div className="forge-heading"><span>🛡️ FRACTION FORGE</span><b>Match the castle shield</b></div>
    <div className="fraction-row"><strong>{targetNumerator}/{targetDenominator}</strong><div className="fraction-tiles target">{Array.from({length:targetDenominator},(_,i)=><i key={i} className={i<targetNumerator?'filled':''}/>)}</div></div>
    <div className="equivalent-mark">=</div>
    <div className="fraction-row build"><strong>{filled}/{buildDenominator}</strong><div className="fraction-tiles">{Array.from({length:buildDenominator},(_,i)=><button key={i} className={i<filled?'filled':''} disabled={locked} onClick={()=>onFill(i+1)} aria-label={`Fill ${i+1} of ${buildDenominator} pieces`}/>)}</div></div>
    <button className="claim-castle" disabled={locked||filled===0} onClick={onClaim}>⚔️ Claim with {filled}/{buildDenominator}</button>
    <small>Tap a tile to fill the bar, then claim the castle.</small>
  </div>;
}

function EquationEscapeGame({steps,solution,stage,errorCount,locked,onAction,onUnlock}:{steps:{equation:string;choices:string[];correct:string;result:string}[];solution:number;stage:number;errorCount:number;locked:boolean;onAction:(action:string)=>void;onUnlock:()=>void}){
  const solved=stage>=steps.length;
  const complete=solved&&locked;
  const current=steps[Math.min(stage,steps.length-1)];
  const shownEquation=solved?'Code recovered':current.equation;
  const [leftSide,rightSide]=shownEquation.split('=').map(part=>part.trim());
  const disabledLasers=Math.min(6,Math.round((stage/steps.length)*6));
  const status=complete?'VAULT OPEN':solved?'ACCESS CODE FOUND':errorCount?'ALARM TRIGGERED':'SECURITY SYSTEM ACTIVE';
  return <div className={`equation-escape-game ${errorCount?'alarm':''}`}>
    <div className="escape-heading"><span>EQUATION ESCAPE VAULT</span><b>{status}</b></div>
    <div className={`escape-stage ${solved?'code-found':''} ${complete?'opened':''}`}>
      <div className="vault-wall"><i/><i/><i/><i/><i/><i/><i/><i/></div>
      <div className="security-lasers">{Array.from({length:6},(_,i)=><i key={i} className={i<disabledLasers?'disabled':''}/>)}</div>
      <div className="escape-agent">🥷</div>
      <motion.div className="vault-door" animate={complete?{x:118,rotate:12}:errorCount?{x:[0,-7,7,-5,5,0]}:{rotate:[0,1.5,0]}} transition={{duration:complete?.9:errorCount?.45:2.6,repeat:complete||errorCount?0:Infinity}}>
        <div className="vault-wheel"><i/><i/><i/><i/><span>{solved?'OPEN':'LOCK'}</span></div>
        <div className="vault-bolts">{Array.from({length:8},(_,i)=><i key={i}/>)}</div>
      </motion.div>
      <div className="equation-monitor"><small>LIVE EQUATION FEED</small><motion.b key={`${stage}-${errorCount}`} initial={errorCount?{x:-7,opacity:.7}:{scale:.94}} animate={errorCount?{x:[-7,7,-5,5,0],opacity:1}:{scale:1}}>{shownEquation}</motion.b><em>{solved?'CODE READY':`LOCK ${stage+1} OF ${steps.length}`}</em></div>
      <div className={`balance-rig ${errorCount?'unbalanced':''}`}><div className="balance-beam"><i/><span/><b/></div><div className="balance-pan left"><strong>{leftSide}</strong></div><div className="balance-pan right"><strong>{rightSide}</strong></div><small>KEEP BOTH SIDES BALANCED</small></div>
      <AnimatePresence>
        {complete&&<motion.div className="escape-success" initial={{opacity:0,scale:.65}} animate={{opacity:1,scale:1}}>ESCAPE ROUTE OPEN</motion.div>}
        {errorCount>0&&!solved&&<motion.div className="escape-alarm" key={errorCount} initial={{opacity:0,scale:1.2}} animate={{opacity:1,scale:1}}>BALANCE BREACH</motion.div>}
      </AnimatePresence>
      <div className="escape-floor"><i/><i/><i/><i/><i/></div>
    </div>
    <div className="lock-progress"><span>LASER LOCKS</span>{Array.from({length:steps.length},(_,i)=><i key={i} className={i<stage?'off':i===stage?'active':''}/>) }<b>{stage}/{steps.length}</b></div>
    {!solved?<><div className="escape-command"><span>COMMAND</span><b>Apply the same operation to both sides</b></div><div className="operation-console">{current.choices.map((action,index)=><motion.button whileTap={{scale:.95}} key={action} disabled={locked} onClick={()=>onAction(action)}><i>{index+1}</i><span><small>APPLY BOTH SIDES</small><b>{action}</b></span><em>EXECUTE</em></motion.button>)}</div></>:<div className="access-console"><div><small>ACCESS CODE</small><b>READY</b></div><button disabled={locked} onClick={onUnlock}>{complete?'VAULT OPEN':'OPEN VAULT'}</button></div>}
    {errorCount>0&&!solved&&<motion.small key={errorCount} initial={{opacity:0,y:-3}} animate={{opacity:1,y:0}}>That command tilted the balance and cost one life. Choose a matching operation.</motion.small>}
  </div>;
}

function AngleSniperGame({aim,misses,locked,firing,lastShot,onAim,onFire}:{aim:number;misses:number;locked:boolean;firing:boolean;lastShot:AngleShot|null;onAim:(angle:number)=>void;onFire:()=>void}){
  const hit=Boolean(lastShot?.hit&&locked);
  const miss=Boolean(lastShot&&!lastShot.hit&&!firing);
  const status=hit?'BULLSEYE CONFIRMED':firing?'ARROW IN FLIGHT':miss?'SHOT MISSED':'CALIBRATE THE SCOPE';
  return <div className="angle-sniper-game">
    <div className="sniper-heading"><span>ANGLE SNIPER RANGE</span><b>{status}</b></div>
    <div className={`sniper-stage ${hit?'bullseye':''} ${miss?'missed':''}`}>
      <div className="range-sky"><i/><i/><i/><i/><i/><i/></div>
      <div className="range-mountains"><i/><i/><i/></div>
      <div className="range-towers"><i/><i/></div>
      <div className="target-drone"><motion.div animate={hit?{scale:[1,1.25,1],rotate:[0,18,0]}:{y:[0,-8,0],x:[0,5,-4,0]}} transition={{duration:hit?.7:2.2,repeat:hit?0:Infinity}}><i/><i/><i/><span>◎</span></motion.div><small>MOVING TARGET</small></div>
      <div className="archer-platform"><span>🏹</span><i/></div>
      <AnimatePresence>{lastShot&&(firing||hit)&&<motion.div key={lastShot.id} className={`range-arrow ${lastShot.hit?'hit':'miss'}`} initial={{left:'19%',top:'72%',rotate:-18,opacity:1}} animate={lastShot.hit?{left:'calc(100% - 142px)',top:72,rotate:-18,opacity:1}:{left:'72%',top:'58%',rotate:12,opacity:.55}} exit={{opacity:0}} transition={{duration:.6,ease:'easeOut'}}>➶</motion.div>}</AnimatePresence>
      <div className="wind-streams"><i/><i/><i/></div>
      <div className="sniper-hud"><small>WIND</small><b>CALM</b><i/><small>ARROWS USED</small><em>{misses+1}</em></div>
      <AnimatePresence>
        {hit&&<motion.div className="sniper-success" initial={{opacity:0,scale:.55}} animate={{opacity:1,scale:1}}>BULLSEYE +100</motion.div>}
        {miss&&<motion.div className="sniper-failure" key={misses} initial={{opacity:0,scale:1.2,rotate:-7}} animate={{opacity:1,scale:1,rotate:-4}}>MISS - RECALIBRATE</motion.div>}
      </AnimatePresence>
      <div className="range-ground"><i/><i/><i/><i/><i/></div>
    </div>
    <div className="sniper-console">
      <div className="scope-dial"><div className="scope-arc"><i className="scope-needle" style={{transform:`rotate(${aim-90}deg)`}}/><span/></div><small className="scope-zero">0°</small><small className="scope-ninety">90°</small><small className="scope-max">180°</small><b>{aim}°</b></div>
      <div className="scope-controls"><div><span>LIVE AIM</span><b>{aim}°</b><em>{locked?'TARGET LOCKED':'DRAG TO CALIBRATE'}</em></div><input aria-label="Aim angle" type="range" min="0" max="180" step="1" value={aim} disabled={locked} onChange={event=>onAim(Number(event.target.value))}/><div className="scope-buttons"><button disabled={locked} onClick={()=>onAim(Math.max(0,aim-1))}>−1°</button><button className="range-fire" disabled={locked} onClick={onFire}>{firing?'ARROW FLYING':'FIRE ARROW'}</button><button disabled={locked} onClick={()=>onAim(Math.min(180,aim+1))}>+1°</button></div></div>
    </div>
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0,y:-3}} animate={{opacity:1,y:0}}>Adjust the scope using the angle rule and fire again. Every miss costs one life.</motion.small>}
  </div>;
}

function TriangleDefenseGame({mode,start=45,fixedAngles,sides,options,setting,misses,locked,firing,onSetting,onTest}:{mode:'angle'|'classify'|'property';target:number|string;start?:number;fixedAngles?:[number,number];sides?:[number,number,number];options:string[];setting:number;misses:number;locked:boolean;firing:boolean;onSetting:(value:number)=>void;onTest:(value:number|string)=>void}){
  const apexX=150+(setting-(start||45))*.45;
  const shield=Math.max(12,100-misses*30);
  const miss=misses>0&&!locked&&!firing;
  const status=locked?'WAVE DEFEATED':firing?'TRIANGLE STRIKE LAUNCHED':miss?'ENEMY COUNTERATTACK':'ENEMY IN RANGE';
  return <div className="triangle-defense-game">
    <div className="defense-heading"><span>TRIANGLE DEFENSE COMMAND</span><b>{status}</b></div>
    <div className={`defense-stage ${mode} ${locked?'cleared':''} ${miss?'under-attack':''}`}>
      <div className="defense-sky"><i/><i/><i/><i/><i/><i/></div>
      <div className="defense-city"><i/><i/><i/><i/><i/></div>
      <div className="player-fortress"><span>🧙🏽‍♀️</span><i/><b>△</b></div>
      <motion.div className="enemy-beast" animate={locked?{x:120,y:-50,rotate:25,opacity:0}:miss?{x:[0,-18,0],scale:[1,1.12,1]}:{y:[0,-7,0]}} transition={{duration:locked?.8:miss?.5:1.8,repeat:locked||miss?0:Infinity}}><span>{mode==='property'?'🐉':mode==='classify'?'👾':'☄️'}</span><i/></motion.div>
      <div className="defense-shield"><i style={{height:`${shield}%`}}/><span>{shield}%</span></div>
      <div className="defense-hud"><div><small>FORTRESS SHIELD</small><i><em style={{width:`${shield}%`}}/></i></div><strong>WAVE {mode==='angle'?'1':mode==='classify'?'2':'3'}</strong><div><small>ENEMY CORE</small><i><em className="enemy" style={{width:locked?'0%':'100%'}}/></i></div></div>
      <div className="triangle-core">
        {mode==='angle'&&<svg viewBox="0 0 300 160" role="img" aria-label="Triangle cannon with two fixed angles and one player-controlled angle"><defs><linearGradient id="defenseBeam" x1="0" x2="1"><stop stopColor="#75f2df"/><stop offset="1" stopColor="#ffe36e"/></linearGradient></defs><polygon points={`28,135 ${apexX},22 272,135`} fill="#48d9cf22" stroke="url(#defenseBeam)" strokeWidth="8" strokeLinejoin="round"/><circle cx={apexX} cy="22" r="11" fill="#ffe36e"/><text x="39" y="126">{fixedAngles?.[0]}°</text><text x="239" y="126">{fixedAngles?.[1]}°</text><text x={apexX-12} y="55">{setting}°</text></svg>}
        {mode==='classify'&&<svg viewBox="0 0 300 155" role="img" aria-label="Scanned enemy triangle with side lengths"><polygon points="38,132 150,22 264,132" fill="#5be9dd22" stroke="#79f2e0" strokeWidth="8" strokeLinejoin="round"/><text x="72" y="80">{sides?.[0]}</text><text x="218" y="80">{sides?.[1]}</text><text x="142" y="149">{sides?.[2]}</text></svg>}
        {mode==='property'&&<svg viewBox="0 0 300 150" role="img" aria-label="Triangle exterior angle power core"><polygon points="42,125 145,22 235,125" fill="#5be9dd22" stroke="#79f2e0" strokeWidth="8"/><line x1="42" y1="125" x2="286" y2="125" stroke="#ffe36e" strokeWidth="8"/><path d="M235 125 Q252 92 273 119" fill="none" stroke="#ff698d" strokeWidth="5"/><text x="250" y="91">⚡</text></svg>}
        <small>{mode==='angle'?'ANGLE CANNON':mode==='classify'?'ENEMY SIDE SCAN':'EXTERIOR CORE SCAN'}</small>
      </div>
      <AnimatePresence>{firing&&<motion.div className="triangle-projectile" initial={{left:'28%',bottom:70,scale:.45,opacity:.4}} animate={{left:'75%',bottom:132,scale:1.2,opacity:1,rotate:180}} exit={{opacity:0}} transition={{duration:.58}}>△</motion.div>}</AnimatePresence>
      <AnimatePresence>
        {locked&&<motion.div className="defense-success" initial={{opacity:0,scale:.6}} animate={{opacity:1,scale:1}}>WAVE CLEARED</motion.div>}
        {miss&&<motion.div className="defense-failure" key={misses} initial={{opacity:0,scale:1.2}} animate={{opacity:1,scale:1}}>SHIELD HIT</motion.div>}
      </AnimatePresence>
      <div className="defense-floor"><i/><i/><i/><i/><i/></div>
    </div>
    {mode==='angle'&&<div className="cannon-console"><div><small>CANNON CHARGE</small><b>{setting}°</b><em>Set the missing angle</em></div><input aria-label="Missing triangle angle" type="range" min="20" max="120" step="1" value={setting} disabled={locked} onChange={event=>onSetting(Number(event.target.value))}/><div><button disabled={locked} onClick={()=>onSetting(Math.max(20,setting-1))}>−1°</button><button className="defense-launch" disabled={locked} onClick={()=>onTest(setting)}>{firing?'STRIKE FLYING':'LAUNCH STRIKE'}</button><button disabled={locked} onClick={()=>onSetting(Math.min(120,setting+1))}>+1°</button></div></div>}
    {mode==='classify'&&<><div className="defense-command"><span>DEPLOY</span><b>Choose the shield matching the scanned side pattern</b></div><div className="defense-runes">{options.map((option,index)=><motion.button whileTap={{scale:.95}} disabled={locked||firing} key={option} onClick={()=>onTest(option)}><i>{index+1}</i><span><small>TRIANGLE SHIELD</small><b>{option}</b></span><em>DEPLOY</em></motion.button>)}</div></>}
    {mode==='property'&&<><div className="defense-command"><span>FINAL STRIKE</span><b>Choose the rule that powers the exterior-angle core</b></div><div className="defense-runes property">{options.map((option,index)=><motion.button whileTap={{scale:.95}} disabled={locked||firing} key={option} onClick={()=>onTest(option)}><i>{index+1}</i><span><small>POWER RULE</small><b>{option}</b></span><em>CAST</em></motion.button>)}</div></>}
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0,y:-3}} animate={{opacity:1,y:0}}>The fortress shield took damage. Recheck the triangle rule and counterattack.</motion.small>}
  </div>;
}

function RatioBubbleShooter({palette,options,misses,locked,firing,lastShot,onShoot}:{palette:string;options:string[];misses:number;locked:boolean;firing:boolean;lastShot:BubbleShot|null;onShoot:(index:number,color:string)=>void}){
  const colors=[palette,'#a978ff','#ff8ab3','#ffb45e'];
  return <div className="bubble-shooter">
    <div className="bubble-heading"><span>🫧 RATIO BUBBLE SHOOTER</span><b>{firing?'BUBBLE IN FLIGHT':locked?'TARGET POPPED':'TAP A BUBBLE'}</b></div>
    <div className="bubble-field">
      {options.map((option,index)=>{const color=colors[index%colors.length];const selected=firing&&lastShot?.targetIndex===index;return <motion.button key={option} className={selected?'shot':''} style={{background:`radial-gradient(circle at 30% 25%,#fff,${color} 28%,${color}cc 65%,${color}88)`}} disabled={locked} onClick={()=>onShoot(index,color)} animate={{y:[0,-7-(index%2)*3,0],x:[0,index%2?4:-4,0]}} transition={{duration:2.2+index*.25,repeat:Infinity,ease:'easeInOut'}}><small>{String.fromCharCode(65+index)}</small><strong>{option}</strong><i/></motion.button>})}
      <div className="bubble-cannon"><span>🔫</span><i/><em>READY</em></div>
    </div>
    {misses>0&&!locked&&<motion.p key={misses} initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}}>⚠ Wrong bubble popped. Recalculate the ratio and shoot again.</motion.p>}
  </div>;
}

function DataCaseBoard({display,values,labels,options,misses,locked,firing,selected,onSolve}:{display:'bars'|'mean'|'frequency'|'median'|'range';values:number[];labels?:string[];options:string[];misses:number;locked:boolean;firing:boolean;selected:number|null;onSolve:(index:number)=>void}){
  const max=Math.max(...values),counts=values.reduce<Record<number,number>>((all,value)=>({...all,[value]:(all[value]||0)+1}),{});
  return <div className="data-case-board">
    <div className="case-heading"><span>🔎 LIVE EVIDENCE SCANNER</span><b>{firing?'ANALYSING':locked?'CASE SOLVED':'CASE ACTIVE'}</b></div>
    <div className={`evidence-screen ${firing?'scanning':''}`}>
      <div className="scan-line"/>
      {display==='bars'&&<div className="detective-bars">{values.map((value,index)=><div key={labels?.[index]}><i style={{height:`${28+(value/max)*78}px`}}><em>{value}</em></i><small>{labels?.[index]}</small></div>)}</div>}
      {display==='mean'&&<div className="mean-evidence"><span>{values.join(' + ')}</span><b>÷ {values.length}</b><strong>= ?</strong></div>}
      {display==='frequency'&&<div className="frequency-evidence">{Object.entries(counts).map(([value,count])=><div key={value}><span>{Array.from({length:count},(_,i)=><i key={i}/>)}</span><b>{value}</b><small>{count} time{count>1?'s':''}</small></div>)}</div>}
      {display==='median'&&<div className="ordered-evidence">{values.map(value=><span key={value}>{value}</span>)}</div>}
      {display==='range'&&<div className="range-evidence"><div><small>SMALLEST</small><b>{Math.min(...values)}</b></div><span>← DIFFERENCE →</span><div><small>GREATEST</small><b>{max}</b></div></div>}
    </div>
    <p>Select the evidence that closes this case:</p>
    <div className="case-options">{options.map((option,index)=><motion.button whileTap={{scale:.97}} className={selected===index?'selected':''} disabled={locked} key={option} onClick={()=>onSolve(index)}><span>{String.fromCharCode(65+index)}</span>{option}</motion.button>)}</div>
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0}} animate={{opacity:1}}>⚠ Evidence rejected. Inspect the data and try another conclusion.</motion.small>}
  </div>;
}

function CongruenceCardGame({evidence,sideLabels,options,misses,locked,firing,selected,onMatch}:{evidence:'SSS'|'SAS'|'ASA'|'RHS'|'AAA';sideLabels?:string[];options:string[];misses:number;locked:boolean;firing:boolean;selected:number|null;onMatch:(index:number)=>void}){
  const labels=evidence==='SSS'?(sideLabels||['SIDE 1','SIDE 2','SIDE 3']):evidence==='SAS'?['SIDE','ANGLE','SIDE']:evidence==='ASA'?['ANGLE','SIDE','ANGLE']:evidence==='RHS'?['RIGHT ANGLE','HYPOTENUSE','ONE SIDE']:['ANGLE','ANGLE','ANGLE'];
  return <div className="congruence-card-game">
    <div className="card-game-heading"><span>🃏 CONGRUENCE CARD MATCH</span><b>{firing?'FLIPPING CARD':locked?'CORRECT MATCH':'CHOOSE ONE RULE'}</b></div>
    <div className="triangle-card-pair">
      <div className="geometry-card blue"><small>TRIANGLE A</small><svg viewBox="0 0 180 135"><polygon points="20,115 88,16 160,115"/>{evidence==='RHS'&&<path d="M21 115v-17h17"/>}</svg><div>{labels.map((label,index)=><span key={`${label}-${index}`}>{label}</span>)}</div></div>
      <strong>{evidence==='AAA'?'≠':'='}</strong>
      <div className={`geometry-card purple ${evidence==='AAA'?'smaller':''}`}><small>TRIANGLE B</small><svg viewBox="0 0 180 135"><polygon points="20,115 88,16 160,115"/>{evidence==='RHS'&&<path d="M21 115v-17h17"/>}</svg><div>{labels.map((label,index)=><span key={`${label}-${index}`}>{label}</span>)}</div></div>
    </div>
    <p>Tap the card that answers the question:</p>
    <div className="answer-rule-cards">{options.map((option,index)=><motion.button whileTap={{rotateY:15,scale:.96}} className={selected===index?'selected':''} disabled={locked||firing} key={option} onClick={()=>onMatch(index)}><i>{String.fromCharCode(65+index)}</i><b>{option}</b><span>△</span></motion.button>)}</div>
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0}} animate={{opacity:1}}>Try again. Read the short clue and choose another card.</motion.small>}
  </div>;
}

function ConstructionLab({mode,sides,options,misses,locked,firing,selected,onTest}:{mode:'beams'|'tool'|'kit'|'lengths'|'unique';sides?:number[];options:string[];misses:number;locked:boolean;firing:boolean;selected:number|null;onTest:(index:number)=>void}){
  const toolIcons:Record<string,string>={Protractor:'📐',Compass:'🧭','Set square':'📏',Calculator:'🧮'};
  return <div className="construction-lab">
    <div className="lab-heading"><span>🔧 TRIANGLE MAKER GARAGE</span><b>{firing?'ASSEMBLING':locked?'BUILD COMPLETE':'CHOOSE YOUR PARTS'}</b></div>
    <div className={`lab-screen ${firing?'building':''}`}>
      {firing&&<motion.div className="build-action" initial={{scale:.6,opacity:0}} animate={{scale:1,opacity:1}}><span>⚙️</span><b>BUILDING</b><i>🔨</i></motion.div>}
      {mode==='beams'&&<div className="rod-test"><svg viewBox="0 0 300 150"><line x1="40" y1="125" x2="140" y2="32"/><line x1="140" y1="32" x2="262" y2="125"/><line className="gap" x1="262" y1="125" x2="40" y2="125"/><text x="72" y="70">{sides?.[0]} cm</text><text x="205" y="70">{sides?.[1]} cm</text><text x="132" y="143">{sides?.[2]} cm</text></svg><b>WILL THE THREE RODS CLOSE?</b></div>}
      {mode==='tool'&&<div className="tool-rack">{options.map(option=><div key={option}><span>{toolIcons[option]||'🔧'}</span><small>{option}</small></div>)}</div>}
      {mode==='kit'&&<div className="sas-kit"><div><span>📏</span><b>SIDE</b></div><strong>+</strong><div><span>📐</span><b>?</b></div><strong>+</strong><div><span>📏</span><b>SIDE</b></div></div>}
      {mode==='lengths'&&<div className="length-blueprints">{options.map((option,index)=><div className={selected===index?'active':''} key={option}><svg viewBox="0 0 90 65"><polygon points="8,57 45,7 82,57"/></svg><small>{option}</small></div>)}</div>}
      {mode==='unique'&&<div className="size-test"><div><svg viewBox="0 0 120 90"><polygon points="8,82 58,8 112,82"/></svg><small>SMALL</small></div><b>SAME ANGLES</b><div className="large"><svg viewBox="0 0 120 90"><polygon points="8,82 58,8 112,82"/></svg><small>LARGE</small></div></div>}
    </div>
    <div className="garage-progress"><span>CHOOSE</span><i className={selected!==null?'done':''}/><span>BUILD</span><i className={firing||locked?'done':''}/><span>COMPLETE</span></div>
    <p>{mode==='tool'?'Choose a tool from the garage:':mode==='kit'?'Choose the correct construction kit:':'Choose what the builder should use:'}</p>
    <div className={`lab-options ${mode==='tool'?'tools':''}`}>{options.map((option,index)=><motion.button whileTap={{scale:.96}} className={selected===index?'selected':''} disabled={locked||firing} key={option} onClick={()=>onTest(index)}><span>{mode==='tool'?toolIcons[option]||'🔧':String.fromCharCode(65+index)}</span><b>{option}</b></motion.button>)}</div>
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0}} animate={{opacity:1}}>🔩 Build failed. Change the part or answer and rebuild.</motion.small>}
  </div>;
}

function ExpressionFactoryGame({mode,tokens,options,answer,misses,locked,firing,selected,onProduce}:{mode:'combine'|'count'|'substitute'|'like'|'simplify';tokens:string[];options:string[];answer:number;misses:number;locked:boolean;firing:boolean;selected:number|null;onProduce:(index:number)=>void}){
  const instruction={combine:'Combine matching x-parts',count:'Count the term crates',substitute:'Run the numbers through the machine',like:'Choose a matching variable part',simplify:'Combine variable and number parts'}[mode];
  const accepted=selected===answer&&(firing||locked);
  const rejected=selected!==null&&selected!==answer&&firing;
  return <div className="expression-factory-game">
    <div className="factory-heading"><span>🏭 EXPRESSION PRODUCTION LINE</span><b>{accepted?'BELT TO OUTPUT':rejected?'OUTPUT REJECTED':firing?'MACHINE RUNNING':locked?'ORDER COMPLETE':'NEW ORDER'}</b></div>
    <div className={`factory-machine ${firing?'running':''} ${accepted?'accepted':''} ${rejected?'rejected':''}`}>
      <div className="factory-gears"><span>⚙️</span><span>⚙️</span></div>
      <div className="term-conveyor">{tokens.map((token,index)=><motion.div key={`${token}-${index}`} animate={accepted?{x:[0,35,130,230],opacity:[1,1,.85,.08],scale:[1,1,.96,.85]}:rejected?{x:[0,17,-10,0],rotate:[0,2,-4,0]}:firing?{x:[0,18,42],opacity:[1,1,.45]}:{y:[0,-3,0]}} transition={{duration:accepted?0.92:firing?0.55:1.8,repeat:firing?0:Infinity,delay:index*.08,ease:'easeInOut'}}><small>PART {index+1}</small><b>{token}</b></motion.div>)}</div>
      <div className="expression-press"><span>{accepted?'📦':rejected?'⚠️':firing?'✨':'⇢'}</span><b>{accepted?'OUTPUT!':rejected?'RETRY':firing?'MAKING...':'OUTPUT'}</b></div>
      <AnimatePresence>{accepted&&<motion.div className="factory-output-box" initial={{opacity:0,scale:.72,x:-20}} animate={{opacity:1,scale:1,x:0}} exit={{opacity:0}} transition={{delay:.48,duration:.28}}><small>OUTPUT</small><b>ACCEPTED</b></motion.div>}</AnimatePresence>
    </div>
    <p>{instruction}:</p>
    <div className="product-bins">{options.map((option,index)=><motion.button whileTap={{scale:.96}} className={selected===index?'selected':''} disabled={locked||firing} key={option} onClick={()=>onProduce(index)}><span>{String.fromCharCode(65+index)}</span><b>{option}</b><i>📦</i></motion.button>)}</div>
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0}} animate={{opacity:1}}>⚠ Product rejected. Check the algebra parts and try another output.</motion.small>}
  </div>;
}

function ExponentTowerGame({base,exponent,options,answer,misses,locked,firing,selected,clock,onFire}:{base:string;exponent:string;chargeLabel:string;options:string[];answer:number;misses:number;locked:boolean;firing:boolean;selected:number|null;clock:number;onFire:(index:number)=>void}){
  const hit=selected===answer&&(firing||locked);
  const miss=selected!==null&&selected!==answer&&firing;
  const cells=[0,1,2,3,4];
  const boost=Math.max(10,Math.round((clock/12)*100));
  return <div className="exponent-tower-game">
    <div className="power-heading"><span>🚀 EXPONENT ROCKET LAUNCH</span><b>{hit?'ROCKET ASCENDING':miss?'ROCKET DROPPING':firing?'BOOSTER IGNITED':'CHOOSE ROCKET FUEL'}</b></div>
    <div className="launch-hud"><span>WARP WINDOW <b>{clock}s</b></span><i><em style={{width:`${boost}%`}}/></i><span>BOOST {boost}%</span></div>
    <div className={`power-arena ${hit?'hit':''} ${miss?'miss':''}`}>
      <div className="asteroid-field"><span>✦</span><span>◆</span><span>✦</span></div>
      <div className="power-track">
        <motion.div className={`power-rocket ${miss?'engine-off':''}`} animate={hit?{x:[0,75,145,205],y:[0,-55,-130,-205],rotate:[-8,4,12,0],scale:[1,1.08,1.12,.92],opacity:[1,1,1,.35]}:miss?{x:[0,12,22,30],y:[0,75,155,240],rotate:[-8,-13,-20,-22],scale:[1,.95,.88,.8],opacity:[1,1,.9,.55]}:firing?{x:[0,52,88],y:[0,-12,-24],rotate:[-8,4,9],scale:[1,1.04,1.02]}:{y:[0,-5,0]}} transition={{duration:hit?0.9:miss?3.2:firing?0.38:1.6,repeat:firing||hit||miss?0:Infinity,ease:miss?'easeInOut':'easeInOut'}}><span>{miss?<b className="rocket-shell" aria-hidden="true"><em/><strong/></b>:'🚀'}</span><i/></motion.div>
        {firing&&!miss&&<motion.i className={`power-beam ${hit?'good':'bad'}`} initial={{scaleX:0,opacity:.2}} animate={{scaleX:1,opacity:1}} transition={{duration:.55}}/>}
      </div>
      <div className="power-tower">
        <motion.div className="tower-core" animate={hit?{scale:[1,1.22,1],boxShadow:['0 0 15px #8df2ff','0 0 40px #ffe66d','0 0 24px #8df2ff']}:miss?{x:[0,-8,8,-5,5,0]}:{scale:[1,1.04,1]}} transition={{duration:hit?0.7:miss?0.45:1.4,repeat:hit||miss?0:Infinity}}>
          <small>POWER</small><strong>{base}</strong><em>{exponent}</em>
        </motion.div>
        <div className="charge-cells">{cells.map(cell=><i key={cell} className={hit||cell<Math.min(4,Number(exponent)||2)?'lit':''}/>)}</div>
      </div>
      <AnimatePresence>{hit&&<motion.div className="power-burst" initial={{opacity:0,scale:.5}} animate={{opacity:1,scale:1}} exit={{opacity:0}}><b>LAUNCH</b><small>BOOST CONFIRMED</small></motion.div>}</AnimatePresence>
      {miss&&<motion.div className="power-warning" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>WRONG FUEL — ROCKET DOWN</motion.div>}
    </div>
    <div className="power-options">{options.map((option,index)=><motion.button whileTap={{scale:.96}} className={selected===index?'selected':''} disabled={locked||firing} key={option} onClick={()=>onFire(index)}><span>{String.fromCharCode(65+index)}</span><b>{option}</b><i>◇</i></motion.button>)}</div>
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0}} animate={{opacity:1}}>⚠ The rocket needs the exact power value before the warp window closes.</motion.small>}
  </div>;
}

function QuadrilateralCityGame({district,clue,options,answer,misses,locked,firing,selected,onBuild}:{district:'bridge'|'tower'|'permit';clue:string;options:string[];answer:number;misses:number;locked:boolean;firing:boolean;selected:number|null;onBuild:(index:number)=>void}){
  const hit=selected===answer&&(firing||locked);
  const miss=selected!==null&&selected!==answer&&firing;
  const shapeClass=(option:string)=>option.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const status=hit?'CITY BLOCK BUILT':miss?'PERMIT REJECTED':firing?'CRANE MOVING':locked?'DISTRICT SAFE':'CHOOSE A PERMIT';
  const actionText=hit?'Correct permit! The city block is built.':miss?'Wrong permit. Try a different shape.':firing?'Checking your permit...':'Tap the shape permit that matches the clue.';
  return <div className="quadrilateral-city-game">
    <div className="city-heading"><span>🏙️ LIVE QUADRILATERAL CITY</span><b>{status}</b></div>
    <div className={`city-stage ${district} ${hit?'built':''} ${miss?'failed':''}`}>
      <div className="city-skyline"><i/><i/><i/><i/></div>
      <div className="city-grid-lines"/>
      <motion.div className="city-crane" animate={firing?{x:[0,55,96],rotate:[0,-2,1]}:{x:[0,8,0]}} transition={{duration:firing?0.7:2.4,repeat:firing?0:Infinity,ease:'easeInOut'}}><span/><b/><em>HOOK</em></motion.div>
      <div className="blueprint-pad">
        <small>{district==='bridge'?'PARALLEL PAIR SCAN':district==='tower'?'RIGHT ANGLE SCAN':'SHAPE FAMILY SCAN'}</small>
        <div className={`blueprint-shape ${selected!==null?shapeClass(options[selected]):district}`}>
          <span/><span/><span/><span/>
        </div>
        <strong>{selected!==null?options[selected]:'WAITING FOR PERMIT'}</strong>
      </div>
      <AnimatePresence>
        {hit&&<motion.div className="approved-building" initial={{y:88,opacity:.15,scale:.9}} animate={{y:0,opacity:1,scale:1}} exit={{opacity:0}} transition={{duration:.62,ease:'easeOut'}}>
          <i/><i/><i/><i/><b>BUILT</b>
        </motion.div>}
        {miss&&<motion.div className="rejected-stamp" initial={{scale:1.4,rotate:-12,opacity:0}} animate={{scale:1,rotate:-7,opacity:1}} exit={{opacity:0}}>REJECTED</motion.div>}
      </AnimatePresence>
      <div className="city-traffic"><span/><span/><span/></div>
    </div>
    <div className={`city-result ${hit?'good':miss?'bad':''}`}><span>{hit?'✅':miss?'🚧':'👀'}</span><b>{actionText}</b></div>
    <div className="city-mission"><span>LOOK FOR</span><b>{clue}</b></div>
    <div className="permit-cards">{options.map((option,index)=>{const cardState=selected===index?'selected':'';return <motion.button whileTap={{scale:.96}} className={cardState} disabled={locked||firing} key={option} onClick={()=>onBuild(index)}><i>{String.fromCharCode(65+index)}</i><span className={`mini-shape ${shapeClass(option)}`}/><b>{option}</b><em>PERMIT</em></motion.button>})}</div>
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0}} animate={{opacity:1}}>🚧 Bad permit. Read the blueprint clue and choose the shape that can actually be built.</motion.small>}
  </div>;
}

function FarmBuilderGame({mode,length,breadth,area,clue,options,answer,misses,locked,firing,selected,onBuild}:{mode:'perimeter'|'area'|'side';length?:number;breadth?:number;area?:number;clue:string;options:string[];answer:number;misses:number;locked:boolean;firing:boolean;selected:number|null;onBuild:(index:number)=>void}){
  const hit=selected===answer&&(firing||locked);
  const miss=selected!==null&&selected!==answer&&firing;
  const fieldLabel=mode==='side'?`AREA ${area} m²`:`${length} m × ${breadth} m`;
  const status=hit?'FARM COMPLETE':miss?'PLAN FAILED':firing?'BUILDING NOW':locked?'READY TO HARVEST':'CHOOSE A PLAN';
  const actionText=hit?'Correct plan! The farm is ready.':miss?'Wrong plan. Recalculate and try again.':firing?'Workers are checking the plan...':'Tap the plan that matches the farm job.';
  const metric=mode==='perimeter'?'Fence around':mode==='area'?'Crop area':'One side';
  const progress=hit?100:firing?68:miss?22:Math.min(45,18+misses*9);
  const dimensionA=mode==='side'?'Area':`${length} m`;
  const dimensionB=mode==='side'?`${area} m²`:`${breadth} m`;
  const planLabel=mode==='perimeter'?'Fence plan':mode==='area'?'Crop plan':'Side plan';
  return <div className="farm-builder-game">
    <div className="farm-heading"><span>🌾 LIVE FARM BUILDER</span><b>{status}</b></div>
    <div className={`farm-stage ${mode} ${hit?'built':''} ${miss?'failed':''}`}>
      <div className="farm-hud"><span><small>{mode==='side'?'GIVEN':'LENGTH'}</small><b>{dimensionA}</b></span><span><small>{mode==='side'?'FIND':'BREADTH'}</small><b>{dimensionB}</b></span></div>
      <div className="farm-sun"/>
      <div className="farm-clouds"><i/><i/></div>
      <div className="farm-workers"><i>👩‍🌾</i><i>👨‍🌾</i><i>🧺</i></div>
      <motion.div className="farm-tractor" animate={hit?{left:['calc(100% - 112px)','26px','26px','calc(100% - 112px)','calc(100% - 112px)'],bottom:[31,23,145,145,31],x:[0,0,0,0,0],y:[0,0,0,0,0],rotate:[0,0,10,0,6]}:firing?{left:'26px',bottom:23,x:[0,72,145,215],y:[0,-5,4,0]}:{left:'calc(100% - 112px)',bottom:31,x:0,y:0,rotate:0}} transition={{duration:hit?8:firing?0.85:0,repeat:firing||hit?0:0,ease:'easeInOut'}}>🚜</motion.div>
      <div className="farm-field">
        <div className="measure-tape"><span>{mode==='side'?'?':length} m</span><span>{mode==='side'?'?':breadth} m</span></div>
        <div className={`crop-fill ${hit?'grow':''}`}>{Array.from({length:12},(_,i)=><i key={i}/>)}</div>
        <div className={`farm-fence ${hit||mode==='perimeter'?'active':''}`}><span/><span/><span/><span/></div>
        <strong>{fieldLabel}</strong>
      </div>
      <div className="farm-formula"><small>{metric}</small><b>{mode==='perimeter'?'2 × (L + B)':mode==='area'?'L × B':'side × side = area'}</b></div>
      <AnimatePresence>
        {hit&&<motion.div className="farm-approved" initial={{scale:.7,opacity:0,y:12}} animate={{scale:1,opacity:1,y:0}}>BUILT!</motion.div>}
        {miss&&<motion.div className="farm-rejected" initial={{rotate:-10,scale:1.2,opacity:0}} animate={{rotate:-6,scale:1,opacity:1}}>RECHECK</motion.div>}
      </AnimatePresence>
    </div>
    <div className={`farm-result ${hit?'good':miss?'bad':''}`}><span>{hit?'✅':miss?'🧮':'👷'}</span><b>{actionText}</b></div>
    <div className="farm-progress"><span>BUILD PROGRESS</span><i><em style={{width:`${progress}%`}}/></i><b>{progress}%</b></div>
    <div className="farm-mission"><span>JOB</span><b>{clue}</b></div>
    <div className="farm-plans">{options.map((option,index)=>{const cardState=selected===index?'selected':'';return <motion.button whileTap={{scale:.96}} className={cardState} disabled={locked||firing} key={option} onClick={()=>onBuild(index)}><i>{String.fromCharCode(65+index)}</i><b>{option}</b><em>{planLabel}</em></motion.button>})}</div>
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0}} animate={{opacity:1}}>🚧 Farm plan rejected. Use the formula on the board and pick again.</motion.small>}
  </div>;
}

function SpaceColonyGame({mode,module,objective,options,answer,misses,locked,firing,selected,onDeploy}:{mode:'vertices'|'surface'|'net';module:'cube'|'cylinder'|'cube-net';objective:string;options:string[];answer:number;misses:number;locked:boolean;firing:boolean;selected:number|null;onDeploy:(index:number)=>void}){
  const hit=selected===answer&&(firing||locked);
  const miss=selected!==null&&selected!==answer&&firing;
  const status=hit?'MODULE ONLINE':miss?'DOCKING FAILED':firing?'DEPLOYING POD':locked?'COLONY STABLE':'AWAITING SUPPLY POD';
  const scanLabel=mode==='vertices'?'VERTEX ANCHOR SCAN':mode==='surface'?'HULL SURFACE SCAN':'FOLD BLUEPRINT SCAN';
  const podLabel=mode==='vertices'?'ANCHORS':mode==='surface'?'SURFACES':'BLUEPRINT';
  return <div className="space-colony-game">
    <div className="colony-heading"><span>ORBITAL COLONY CONTROL</span><b>{status}</b></div>
    <div className={`colony-stage ${mode} ${hit?'online':''} ${miss?'failed':''}`}>
      <div className="colony-stars">{Array.from({length:18},(_,i)=><i key={i}/>)}</div>
      <div className="colony-planet"><i/><span/></div>
      <div className="colony-orbit"/>
      <div className="colony-station">
        <div className="station-ring"><i/><i/><i/><i/></div>
        <motion.div className="station-core" animate={hit?{scale:[1,1.18,1],rotate:[0,8,0]}:miss?{x:[0,-6,6,-4,4,0]}:{rotate:[0,3,0]}} transition={{duration:hit?.7:miss?.45:2.4,repeat:hit||miss?0:Infinity}}>
          {module==='cylinder'?<div className="scan-cylinder"><i/><b/></div>:module==='cube-net'?<div className="scan-net">{Array.from({length:6},(_,i)=><i key={i}/>)}</div>:<div className="scan-cube">{Array.from({length:8},(_,i)=><i key={i}/>)}</div>}
        </motion.div>
        <div className="station-docks"><i/><i/></div>
      </div>
      <div className="colony-scan"><small>{scanLabel}</small><b>{selected===null?'SCANNING...':options[selected]}</b><i><em style={{width:`${hit?100:firing?74:miss?28:42}%`}}/></i></div>
      <motion.div className="cargo-pod" animate={hit?{x:[0,-120,-205],y:[0,-38,-12],scale:[1,.92,.7],opacity:[1,1,.25]}:miss?{x:[0,-92,-135],y:[0,-20,80],rotate:[0,-12,-35],opacity:[1,1,.2]}:firing?{x:[0,-72,-118],y:[0,-18,-28]}:{y:[0,-5,0]}} transition={{duration:hit?.9:miss?.9:firing?.65:1.8,repeat:firing||hit||miss?0:Infinity,ease:'easeInOut'}}><span>{selected===null?'?':options[selected]}</span><i/></motion.div>
      <AnimatePresence>
        {hit&&<motion.div className="colony-success" initial={{opacity:0,scale:.7}} animate={{opacity:1,scale:1}}>SYSTEM ONLINE</motion.div>}
        {miss&&<motion.div className="colony-failure" initial={{opacity:0,scale:1.25,rotate:-8}} animate={{opacity:1,scale:1,rotate:-5}}>POD REJECTED</motion.div>}
      </AnimatePresence>
      <div className="colony-floor"><i/><i/><i/><i/><i/></div>
    </div>
    <div className="colony-objective"><span>MISSION</span><b>{objective}</b><em>{hit?'100%':firing?'74%':'42%'}</em></div>
    <div className="supply-pods">{options.map((option,index)=>{const cardState=selected===index?'selected':'';return <motion.button whileTap={{scale:.96}} className={cardState} disabled={locked||firing} key={option} onClick={()=>onDeploy(index)}><i>{String.fromCharCode(65+index)}</i><span><small>{podLabel}</small><b>{option}</b></span><em>DEPLOY</em></motion.button>})}</div>
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0,y:-3}} animate={{opacity:1,y:0}}>Supply pod rejected. Use the scanner clue and deploy a new module.</motion.small>}
  </div>;
}

function FractionEmpireGame({mode,objective,targetNumerator=0,targetDenominator=1,buildDenominator=8,decimal=0,options,answer,filled,misses,locked,firing,selected,onFill,onSiege}:{mode:'forge'|'decimal-gate'|'duel';objective:string;targetNumerator?:number;targetDenominator?:number;buildDenominator?:number;decimal?:number;options:string[];answer:number;filled:number;misses:number;locked:boolean;firing:boolean;selected:number|null;onFill:(value:number)=>void;onSiege:(index:number)=>void}){
  const hit=selected===answer&&(firing||locked);
  const miss=selected!==null&&selected!==answer&&firing;
  const selectedLabel=selected!==null&&selected>=0?options[selected]:mode==='forge'?`${filled}/${buildDenominator}`:'NONE';
  const status=hit?'CASTLE CAPTURED':miss?'SPELL REJECTED':firing?'MAGIC IN FLIGHT':locked?'KINGDOM SECURED':mode==='forge'?'CHARGE THE SHIELD':mode==='decimal-gate'?'CHOOSE A FRACTION KEY':'RAISE A BATTLE BANNER';
  const progress=hit?100:firing?72:miss?18:mode==='forge'?Math.round((filled/buildDenominator)*70):34;
  const claimIndex=options.findIndex(option=>option===`${filled}/${buildDenominator}`);
  return <div className="fraction-empire-game">
    <div className="empire-heading"><span>FRACTION EMPIRE SIEGE</span><b>{status}</b></div>
    <div className={`empire-stage ${mode} ${hit?'captured':''} ${miss?'repelled':''}`}>
      <div className="empire-sky"><i/><i/><i/><i/><i/><i/></div>
      <div className="empire-hills"><i/><i/><i/></div>
      <div className="royal-castle"><div className="castle-tower left"><i/><b/></div><div className="castle-keep"><i/><i/><span/></div><div className="castle-tower right"><i/><b/></div><div className="castle-gate"><span/></div></div>
      <div className="castle-flags"><i/><i/><i/></div>
      <div className="empire-moat"><i/><i/><i/></div>
      <motion.div className="empire-knight" animate={hit?{left:['28px','45%','63%','calc(100% - 146px)'],bottom:[32,42,39,42],x:[0,0,0,0],y:[0,-9,-16,-10],scale:[1,1.05,.92,.42],opacity:[1,1,.95,0]}:miss?{x:[0,74,92,15],rotate:[0,-4,8,0],scale:1,opacity:1}:firing?{x:[0,68,126],y:[0,-5,-10],scale:1,opacity:1}:{x:[0,7,0],scale:1,opacity:1}} transition={{duration:hit?1.35:miss?.85:firing?.7:2.1,repeat:firing||hit||miss?0:Infinity,ease:'easeInOut'}}>🏇</motion.div>
      {mode==='forge'&&<div className="shield-forge-scene"><div className="royal-shield"><span>{targetNumerator}/{targetDenominator}</span>{Array.from({length:targetDenominator},(_,i)=><i key={i} className={i<targetNumerator?'lit':''}/>)}</div><b>ROYAL SHIELD</b></div>}
      {mode==='decimal-gate'&&<div className="decimal-crystal-scene"><motion.div className="decimal-crystal" animate={firing?{rotate:[0,180,360],scale:[1,1.22,1]}:{y:[0,-5,0]}} transition={{duration:firing?.75:1.8,repeat:firing?0:Infinity}}><b>{decimal}</b></motion.div><div className="decimal-cells">{Array.from({length:10},(_,i)=><i key={i} className={i<decimal*10?'lit':''}/>)}</div><small>6 OF 10 CRYSTALS CHARGED</small></div>}
      {mode==='duel'&&<div className="fraction-duel-scene"><div className="duel-banner gold"><small>BANNER A</small><b>2/3</b><i><em style={{height:'67%'}}/></i></div><strong>VS</strong><div className="duel-banner blue"><small>BANNER B</small><b>0.6</b><i><em style={{height:'60%'}}/></i></div></div>}
      <div className="empire-hud"><small>{mode==='forge'?'SHIELD CHARGE':mode==='decimal-gate'?'GATE KEY':'DUEL POWER'}</small><b>{selectedLabel}</b><i><em style={{width:`${progress}%`}}/></i></div>
      <AnimatePresence>
        {hit&&<motion.div className="empire-success" initial={{opacity:0,scale:.65}} animate={{opacity:1,scale:1}}>GATE OPEN!</motion.div>}
        {miss&&<motion.div className="empire-failure" initial={{opacity:0,scale:1.25,rotate:-8}} animate={{opacity:1,scale:1,rotate:-5}}>MAGIC FAILED</motion.div>}
      </AnimatePresence>
      <div className="empire-ground"><i/><i/><i/><i/><i/></div>
    </div>
    <div className="empire-objective"><span>QUEST</span><b>{objective}</b><em>{progress}%</em></div>
    {mode==='forge'?<div className="empire-forge-controls"><div className="forge-bars"><div><small>TARGET</small><b>{targetNumerator}/{targetDenominator}</b>{Array.from({length:targetDenominator},(_,i)=><i key={i} className={i<targetNumerator?'lit':''}/>)}</div><span>=</span><div><small>YOUR SHIELD</small><b>{filled}/{buildDenominator}</b>{Array.from({length:buildDenominator},(_,i)=><button key={i} className={i<filled?'lit':''} disabled={locked||firing} onClick={()=>onFill(i+1)} aria-label={`Charge ${i+1} shield pieces`}/>)}</div></div><button className="storm-castle" disabled={locked||firing||filled===0} onClick={()=>onSiege(claimIndex)}>STORM THE GATE WITH {filled}/{buildDenominator}</button></div>:<div className="empire-runes">{options.map((option,index)=>{const runeState=selected===index?'selected':'';return <motion.button whileTap={{scale:.95}} className={runeState} disabled={locked||firing} key={option} onClick={()=>onSiege(index)}><i>{String.fromCharCode(65+index)}</i><span><small>{mode==='duel'?'BATTLE BANNER':'FRACTION KEY'}</small><b>{option}</b></span><em>CAST</em></motion.button>})}</div>}
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0,y:-3}} animate={{opacity:1,y:0}}>The castle rejected that magic. Rebuild the fraction and strike again.</motion.small>}
  </div>;
}

function IntegerExpeditionGame({mode,objective,start=0,move=0,min,max,options,answer,misses,locked,firing,selected,onClimb}:{mode:'trek'|'peak';objective:string;start?:number;move?:number;min:number;max:number;options:string[];answer:number;misses:number;locked:boolean;firing:boolean;selected:number|null;onClimb:(index:number)=>void}){
  const hit=selected===answer&&(firing||locked);
  const miss=selected!==null&&selected!==answer&&firing;
  const toNumber=(value:string)=>Number(value.replace('−','-'));
  const ranked=[...options.map(toNumber)].sort((a,b)=>a-b);
  const position=(value:number)=>{const rank=ranked.indexOf(value);const fallback=(value-min)/Math.max(1,max-min);const ratio=rank>=0?rank/Math.max(1,ranked.length-1):fallback;return{x:14+ratio*70,y:34+ratio*82}};
  const startPosition=position(start);
  const selectedPosition=selected===null?startPosition:position(toNumber(options[selected]));
  const status=hit?'SUMMIT SECURED':miss?'ROUTE BLOCKED':firing?'CLIMBING NOW':locked?'TRAIL COMPLETE':mode==='peak'?'CHOOSE THE HIGHEST CAMP':'PLOT THE LANDING CAMP';
  const direction=move>0?'ASCEND RIGHT':move<0?'DESCEND LEFT':'FIND THE GREATEST';
  const progress=hit?100:firing?68:miss?20:32;
  return <div className="integer-expedition-game">
    <div className="expedition-heading"><span>INTEGER MOUNTAIN EXPEDITION</span><b>{status}</b></div>
    <div className={`expedition-stage ${mode} ${hit?'summit':''} ${miss?'danger':''}`}>
      <div className="expedition-sky"><i/><i/><i/><i/><i/><i/></div>
      <div className="distant-peaks"><i/><i/><i/></div>
      <div className="mountain-face"><span/><span/><span/></div>
      <svg className="climbing-route" viewBox="0 0 500 210" preserveAspectRatio="none" aria-hidden="true"><path d="M45 183 C112 165 126 136 185 140 S265 105 310 111 S384 68 457 40"/><path className="route-glow" d="M45 183 C112 165 126 136 185 140 S265 105 310 111 S384 68 457 40"/></svg>
      <div className="weather-hud"><small>{mode==='peak'?'BEACON SCAN':'ROUTE COMMAND'}</small><b>{direction}</b><i><em style={{width:`${progress}%`}}/></i></div>
      <div className="altitude-scale"><span>HIGH</span><i/><span>LOW</span></div>
      {options.map((option,index)=>{const value=toNumber(option),pos=position(value),campState=selected===index?'chosen':'';return <motion.button key={option} className={`mountain-camp ${campState}`} style={{left:`${pos.x}%`,bottom:pos.y}} disabled={locked||firing} onClick={()=>onClimb(index)} whileHover={{scale:1.08}} whileTap={{scale:.92}}><i/><b>{option}</b><small>CAMP</small></motion.button>})}
      <motion.div className="expedition-climber" style={{left:`${startPosition.x}%`,bottom:startPosition.y+14}} animate={firing||hit||miss?{left:`${selectedPosition.x}%`,bottom:selectedPosition.y+14,rotate:miss?[0,-10,8,0]:[0,-3,2,0]}:{y:[0,-5,0]}} transition={{duration:firing?.75:hit?.8:1.8,repeat:firing||hit||miss?0:Infinity,ease:'easeInOut'}}><span>🧗🏽</span><i/></motion.div>
      <AnimatePresence>
        {hit&&<motion.div className="expedition-success" initial={{opacity:0,scale:.65}} animate={{opacity:1,scale:1}}>CAMP SECURED</motion.div>}
        {miss&&<motion.div className="expedition-failure" initial={{opacity:0,scale:1.25,rotate:-8}} animate={{opacity:1,scale:1,rotate:-5}}>WRONG TRAIL</motion.div>}
      </AnimatePresence>
      <div className="snow-ground"><i/><i/><i/><i/></div>
    </div>
    <div className="expedition-objective"><span>MISSION</span><b>{objective}</b><em>{progress}%</em></div>
    {mode==='trek'&&<div className="route-equation"><span>START <b>{start}</b></span><i>{move>0?'+':'−'} {Math.abs(move)}</i><span>LAND <b>?</b></span></div>}
    {mode==='peak'&&<div className="route-equation peak"><span>LOWER</span><i>move right = greater</i><span>HIGHER</span></div>}
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0,y:-3}} animate={{opacity:1,y:0}}>That trail is unsafe. Follow the integer direction and choose another camp.</motion.small>}
  </div>;
}

function MirrorQuestGame({mode,shape,objective,options,answer,misses,locked,firing,selected,onCast}:{mode:'rotation'|'axes'|'reflection';shape:'hexagon'|'square'|'arrow';objective:string;options:string[];answer:number;misses:number;locked:boolean;firing:boolean;selected:number|null;onCast:(index:number)=>void}){
  const hit=selected===answer&&(firing||locked);
  const miss=selected!==null&&selected!==answer&&firing;
  const selectedValue=selected===null?0:Number(options[selected])||0;
  const status=hit?'TEMPLE AWAKENED':miss?'SPELL BROKEN':firing?'CASTING MIRROR SPELL':locked?'PATH OPEN':'CHOOSE A MIRROR RUNE';
  const runeLabel=mode==='rotation'?'TURN ORDER':mode==='axes'?'LASER COUNT':'MIRROR EFFECT';
  const progress=hit?100:firing?72:miss?18:35;
  return <div className="mirror-quest-game">
    <div className="mirror-heading"><span>MIRROR TEMPLE CHAMBER</span><b>{status}</b></div>
    <div className={`mirror-stage ${mode} ${shape} ${hit?'awakened':''} ${miss?'cracked':''}`}>
      <div className="temple-sky"><i/><i/><i/><i/><i/><i/></div>
      <div className="temple-pillars"><i/><i/><i/><i/></div>
      <div className="mirror-gate"><span/><i/></div>
      {mode==='rotation'&&<div className="rotation-chamber">
        <div className="rotation-orbit">{Array.from({length:6},(_,i)=><i key={i}/>)}</div>
        <motion.div className="hexagon-core" animate={firing?{rotate:selectedValue?360/selectedValue:30}:hit?{rotate:360,scale:[1,1.15,1]}:{rotate:[0,8,0]}} transition={{duration:firing?.7:hit?1.2:2.2,repeat:firing||hit?0:Infinity,ease:'easeInOut'}}><span/></motion.div>
        <b>{selected===null?'?':options[selected]}</b><small>MATCHING POSITIONS</small>
      </div>}
      {mode==='axes'&&<div className="laser-chamber">
        <div className="square-shield"><span/>{Array.from({length:4},(_,i)=><i key={i} className={hit||i<selectedValue?'active':''}/>)}</div>
        <div className="laser-nodes">{Array.from({length:4},(_,i)=><i key={i} className={hit||i<selectedValue?'active':''}/>)}</div>
        <b>{selected===null?'0':options[selected]} / 4</b><small>AXES ARMED</small>
      </div>}
      {mode==='reflection'&&<div className="portal-chamber">
        <motion.div className="scout original" animate={firing?{x:[0,76,123],opacity:[1,1,.18]}:{x:[0,5,0]}} transition={{duration:firing?.7:2,repeat:firing?0:Infinity}}>➤</motion.div>
        <div className="portal-beam"><i/></div>
        <motion.div className={`scout reflected ${hit?'flipped':''}`} initial={{opacity:.18}} animate={hit?{opacity:1,x:[-20,0]}:miss?{opacity:[.2,.8,.2],scale:[1,.8,1]}:{opacity:.22}}>{hit?'➤':'?'}</motion.div>
        <div className="portal-readout"><small>SCOUT SCAN</small><b>{selected===null?'AWAITING RUNE':options[selected]}</b></div>
      </div>}
      <div className="mirror-hud"><small>{runeLabel}</small><b>{selected===null?'NOT SET':options[selected]}</b><i><em style={{width:`${progress}%`}}/></i></div>
      <AnimatePresence>
        {hit&&<motion.div className="mirror-success" initial={{opacity:0,scale:.65}} animate={{opacity:1,scale:1}}>PATH OPEN</motion.div>}
        {miss&&<motion.div className="mirror-failure" initial={{opacity:0,scale:1.3,rotate:-9}} animate={{opacity:1,scale:1,rotate:-6}}>RUNE FAILED</motion.div>}
      </AnimatePresence>
      <div className="temple-floor"><span/><span/><span/><span/><span/></div>
    </div>
    <div className="mirror-objective"><span>QUEST</span><b>{objective}</b><em>{progress}%</em></div>
    <div className="mirror-runes">{options.map((option,index)=>{const cardState=selected===index?'selected':'';return <motion.button whileTap={{scale:.95}} className={cardState} disabled={locked||firing} key={option} onClick={()=>onCast(index)}><i>{index+1}</i><span><small>{runeLabel}</small><b>{option}</b></span><em>CAST</em></motion.button>})}</div>
    {misses>0&&!locked&&<motion.small key={misses} initial={{opacity:0,y:-3}} animate={{opacity:1,y:0}}>The mirror spell broke. Read the chamber clue and cast another rune.</motion.small>}
  </div>;
}

export function Game(){
  const {selectedWorld,setScreen,finish,sound}=useGameStore();const w=worlds[selectedWorld-1],qs=questions[selectedWorld];
  const firstInteraction=qs[0].interaction;
  const [step,setStep]=useState(0),[picked,setPicked]=useState<number|null>(null),[correct,setCorrect]=useState(0),[hint,setHint]=useState(false),[done,setDone]=useState(false),[lives,setLives]=useState(3),[landing,setLanding]=useState<number|null>(null),[fractionFilled,setFractionFilled]=useState(0),[equationStage,setEquationStage]=useState(0),[equationErrors,setEquationErrors]=useState(0),[aimAngle,setAimAngle]=useState(firstInteraction?.kind==='angle-sniper'?firstInteraction.start:90),[angleMisses,setAngleMisses]=useState(0),[angleShot,setAngleShot]=useState<AngleShot|null>(null),[angleFiring,setAngleFiring]=useState(false),[triangleSetting,setTriangleSetting]=useState(firstInteraction?.kind==='triangle-arena'?firstInteraction.start||45:45),[triangleMisses,setTriangleMisses]=useState(0),[trianglePulse,setTrianglePulse]=useState<TrianglePulse|null>(null),[triangleFiring,setTriangleFiring]=useState(false),[bubbleShot,setBubbleShot]=useState<BubbleShot|null>(null),[bubbleFiring,setBubbleFiring]=useState(false),[bubbleMisses,setBubbleMisses]=useState(0),[dataSelected,setDataSelected]=useState<number|null>(null),[dataFiring,setDataFiring]=useState(false),[dataMisses,setDataMisses]=useState(0),[matchSelected,setMatchSelected]=useState<number|null>(null),[matchFiring,setMatchFiring]=useState(false),[matchMisses,setMatchMisses]=useState(0),[buildSelected,setBuildSelected]=useState<number|null>(null),[buildFiring,setBuildFiring]=useState(false),[buildMisses,setBuildMisses]=useState(0),[factorySelected,setFactorySelected]=useState<number|null>(null),[factoryFiring,setFactoryFiring]=useState(false),[factoryMisses,setFactoryMisses]=useState(0),[powerSelected,setPowerSelected]=useState<number|null>(null),[powerFiring,setPowerFiring]=useState(false),[powerMisses,setPowerMisses]=useState(0),[powerClock,setPowerClock]=useState(12),[citySelected,setCitySelected]=useState<number|null>(null),[cityFiring,setCityFiring]=useState(false),[cityMisses,setCityMisses]=useState(0),[farmSelected,setFarmSelected]=useState<number|null>(null),[farmFiring,setFarmFiring]=useState(false),[farmMisses,setFarmMisses]=useState(0),[colonySelected,setColonySelected]=useState<number|null>(null),[colonyFiring,setColonyFiring]=useState(false),[colonyMisses,setColonyMisses]=useState(0),[mirrorSelected,setMirrorSelected]=useState<number|null>(null),[mirrorFiring,setMirrorFiring]=useState(false),[mirrorMisses,setMirrorMisses]=useState(0),[expeditionSelected,setExpeditionSelected]=useState<number|null>(null),[expeditionFiring,setExpeditionFiring]=useState(false),[expeditionMisses,setExpeditionMisses]=useState(0),[empireSelected,setEmpireSelected]=useState<number|null>(null),[empireFiring,setEmpireFiring]=useState(false),[empireMisses,setEmpireMisses]=useState(0);
  const q=qs[step];
  useEffect(()=>{if(q.interaction?.kind!=='exponent-tower'||picked!==null||powerFiring||done)return;const timer=window.setInterval(()=>setPowerClock(value=>{if(value<=1){setPowerMisses(v=>v+1);setLives(v=>Math.max(0,v-1));return 12}return value-1}),1000);return()=>window.clearInterval(timer)},[q.interaction,picked,powerFiring,done]);
  function choose(i:number){if(picked!==null)return;setPicked(i);const right=i===q.answer;if(right)setCorrect(v=>v+1);else setLives(v=>Math.max(0,v-1));tone(right?'correct':'wrong',sound)}
  function chooseNumber(value:number){if(picked!==null)return;setLanding(value);const optionIndex=q.options.findIndex(option=>Number(option.replace('−','-'))===value);choose(optionIndex)}
  function chooseFraction(){const interaction=q.interaction;if(!interaction||interaction.kind!=='fraction-builder')return;const optionIndex=q.options.findIndex(option=>option===`${fractionFilled}/${interaction.buildDenominator}`);choose(optionIndex)}
  function operateEquation(action:string){const interaction=q.interaction;if(!interaction||interaction.kind!=='equation-lock')return;const current=interaction.steps[equationStage];if(action===current.correct){setEquationStage(v=>v+1);setEquationErrors(0);tone('correct',sound)}else{setEquationErrors(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}}
  function unlockEquation(){const interaction=q.interaction;if(!interaction||interaction.kind!=='equation-lock')return;choose(q.options.findIndex(option=>Number(option)===interaction.solution))}
  function fireAngle(){const interaction=q.interaction;if(!interaction||interaction.kind!=='angle-sniper'||angleFiring)return;const hit=aimAngle===interaction.target;const shot={id:Date.now(),started:performance.now(),hit,aim:aimAngle,target:interaction.target};setAngleShot(shot);setAngleFiring(true);window.setTimeout(()=>{setAngleFiring(false);if(hit){choose(q.options.findIndex(option=>Number(option.replace('°',''))===interaction.target))}else{setAngleMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},650)}
  function testTriangle(value:number|string){const interaction=q.interaction;if(!interaction||interaction.kind!=='triangle-arena'||triangleFiring)return;const hit=value===interaction.target;setTrianglePulse({id:Date.now(),started:performance.now(),hit});setTriangleFiring(true);window.setTimeout(()=>{setTriangleFiring(false);if(hit){const optionIndex=q.options.findIndex(option=>typeof value==='number'?Number(option.replace('°',''))===value:option===value);choose(optionIndex)}else{setTriangleMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},650)}
  function shootBubble(index:number,color:string){if(bubbleFiring||picked!==null)return;const hit=index===q.answer;setBubbleShot({id:Date.now(),started:performance.now(),hit,color,targetIndex:index});setBubbleFiring(true);window.setTimeout(()=>{setBubbleFiring(false);if(hit){choose(index)}else{setBubbleMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},600)}
  function solveData(index:number){if(dataFiring||picked!==null)return;const hit=index===q.answer;setDataSelected(index);setDataFiring(true);window.setTimeout(()=>{setDataFiring(false);if(hit){choose(index)}else{setDataSelected(null);setDataMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},520)}
  function solveMatch(index:number){if(matchFiring||picked!==null)return;const hit=index===q.answer;setMatchSelected(index);setMatchFiring(true);window.setTimeout(()=>{setMatchFiring(false);if(hit){choose(index)}else{setMatchSelected(null);setMatchMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},560)}
  function testConstruction(index:number){if(buildFiring||picked!==null)return;const hit=index===q.answer;setBuildSelected(index);setBuildFiring(true);window.setTimeout(()=>{setBuildFiring(false);if(hit){choose(index)}else{setBuildSelected(null);setBuildMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},560)}
  function produceExpression(index:number){if(factoryFiring||picked!==null)return;const hit=index===q.answer;setFactorySelected(index);setFactoryFiring(true);window.setTimeout(()=>{setFactoryFiring(false);if(hit){choose(index)}else{setFactorySelected(null);setFactoryMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},620)}
  function firePower(index:number){if(powerFiring||picked!==null)return;const hit=index===q.answer;setPowerSelected(index);setPowerFiring(true);window.setTimeout(()=>{setPowerFiring(false);if(hit){choose(index)}else{setPowerSelected(null);setPowerMisses(v=>v+1);setPowerClock(12);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},720)}
  function buildCity(index:number){if(cityFiring||picked!==null)return;const hit=index===q.answer;setCitySelected(index);setCityFiring(true);window.setTimeout(()=>{setCityFiring(false);if(hit){choose(index)}else{setCitySelected(null);setCityMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},700)}
  function buildFarm(index:number){if(farmFiring||picked!==null)return;const hit=index===q.answer;setFarmSelected(index);setFarmFiring(true);window.setTimeout(()=>{setFarmFiring(false);if(hit){choose(index)}else{setFarmSelected(null);setFarmMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},760)}
  function deployColony(index:number){if(colonyFiring||picked!==null)return;const hit=index===q.answer;setColonySelected(index);setColonyFiring(true);window.setTimeout(()=>{setColonyFiring(false);if(hit){choose(index)}else{setColonySelected(null);setColonyMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},760)}
  function castMirror(index:number){if(mirrorFiring||picked!==null)return;const hit=index===q.answer;setMirrorSelected(index);setMirrorFiring(true);window.setTimeout(()=>{setMirrorFiring(false);if(hit){choose(index)}else{setMirrorSelected(null);setMirrorMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},760)}
  function climbInteger(index:number){if(expeditionFiring||picked!==null)return;const hit=index===q.answer;setExpeditionSelected(index);setExpeditionFiring(true);window.setTimeout(()=>{setExpeditionFiring(false);if(hit){choose(index)}else{setExpeditionSelected(null);setExpeditionMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},780)}
  function siegeFraction(index:number){if(empireFiring||picked!==null)return;const hit=index===q.answer;setEmpireSelected(index);setEmpireFiring(true);window.setTimeout(()=>{setEmpireFiring(false);if(hit){choose(index)}else{setEmpireSelected(null);setEmpireMisses(v=>v+1);setLives(v=>Math.max(0,v-1));tone('wrong',sound)}},780)}
  function next(){if(step===qs.length-1){const score=correct+(picked===q.answer?1:0);finish(selectedWorld,score,qs.length);tone('victory',sound);setDone(true)}else{const nextInteraction=qs[step+1].interaction;setStep(v=>v+1);setPicked(null);setLanding(null);setFractionFilled(0);setEquationStage(0);setEquationErrors(0);setAimAngle(nextInteraction?.kind==='angle-sniper'?nextInteraction.start:90);setAngleMisses(0);setAngleShot(null);setAngleFiring(false);setTriangleSetting(nextInteraction?.kind==='triangle-arena'?nextInteraction.start||45:45);setTriangleMisses(0);setTrianglePulse(null);setTriangleFiring(false);setBubbleShot(null);setBubbleFiring(false);setBubbleMisses(0);setDataSelected(null);setDataFiring(false);setDataMisses(0);setMatchSelected(null);setMatchFiring(false);setMatchMisses(0);setBuildSelected(null);setBuildFiring(false);setBuildMisses(0);setFactorySelected(null);setFactoryFiring(false);setFactoryMisses(0);setPowerSelected(null);setPowerFiring(false);setPowerMisses(0);setPowerClock(12);setCitySelected(null);setCityFiring(false);setCityMisses(0);setFarmSelected(null);setFarmFiring(false);setFarmMisses(0);setColonySelected(null);setColonyFiring(false);setColonyMisses(0);setMirrorSelected(null);setMirrorFiring(false);setMirrorMisses(0);setExpeditionSelected(null);setExpeditionFiring(false);setExpeditionMisses(0);setEmpireSelected(null);setEmpireFiring(false);setEmpireMisses(0);setHint(false)}}
  function retry(){setStep(0);setPicked(null);setLanding(null);setFractionFilled(0);setEquationStage(0);setEquationErrors(0);setAimAngle(firstInteraction?.kind==='angle-sniper'?firstInteraction.start:90);setAngleMisses(0);setAngleShot(null);setAngleFiring(false);setTriangleSetting(firstInteraction?.kind==='triangle-arena'?firstInteraction.start||45:45);setTriangleMisses(0);setTrianglePulse(null);setTriangleFiring(false);setBubbleShot(null);setBubbleFiring(false);setBubbleMisses(0);setDataSelected(null);setDataFiring(false);setDataMisses(0);setMatchSelected(null);setMatchFiring(false);setMatchMisses(0);setBuildSelected(null);setBuildFiring(false);setBuildMisses(0);setFactorySelected(null);setFactoryFiring(false);setFactoryMisses(0);setPowerSelected(null);setPowerFiring(false);setPowerMisses(0);setPowerClock(12);setCitySelected(null);setCityFiring(false);setCityMisses(0);setFarmSelected(null);setFarmFiring(false);setFarmMisses(0);setColonySelected(null);setColonyFiring(false);setColonyMisses(0);setMirrorSelected(null);setMirrorFiring(false);setMirrorMisses(0);setExpeditionSelected(null);setExpeditionFiring(false);setExpeditionMisses(0);setEmpireSelected(null);setEmpireFiring(false);setEmpireMisses(0);setCorrect(0);setHint(false);setDone(false);setLives(3)}
  const isRight=picked===q.answer;
  const interaction=q.interaction;
  const feedbackTitle=isRight?(interaction?.kind==='angle-sniper'?(angleMisses===0?'Perfect bullseye!':'Target eliminated!'):interaction?.kind==='triangle-arena'?'Enemy wave defeated!':'Mission conquered!'):(interaction?.kind==='angle-sniper'?'Recalibrate and try again.':'Good attempt—review the strategy.');
  const activity=interaction?.kind==='number-line'?<NumberLine {...interaction} picked={landing} onChoose={chooseNumber}/>:interaction?.kind==='integer-expedition'?<IntegerExpeditionGame {...interaction} options={q.options} answer={q.answer} misses={expeditionMisses} locked={picked!==null} firing={expeditionFiring} selected={expeditionSelected} onClimb={climbInteger}/>:interaction?.kind==='fraction-builder'?<FractionBuilder {...interaction} filled={fractionFilled} locked={picked!==null} onFill={setFractionFilled} onClaim={chooseFraction}/>:interaction?.kind==='fraction-empire'?<FractionEmpireGame {...interaction} options={q.options} answer={q.answer} filled={fractionFilled} misses={empireMisses} locked={picked!==null} firing={empireFiring} selected={empireSelected} onFill={setFractionFilled} onSiege={siegeFraction}/>:interaction?.kind==='equation-lock'?<EquationEscapeGame {...interaction} stage={equationStage} errorCount={equationErrors} locked={picked!==null} onAction={operateEquation} onUnlock={unlockEquation}/>:interaction?.kind==='angle-sniper'?<AngleSniperGame aim={aimAngle} misses={angleMisses} locked={picked!==null||angleFiring} firing={angleFiring} lastShot={angleShot} onAim={setAimAngle} onFire={fireAngle}/>:interaction?.kind==='triangle-arena'?<TriangleDefenseGame {...interaction} options={q.options} setting={triangleSetting} misses={triangleMisses} locked={picked!==null||triangleFiring} firing={triangleFiring} onSetting={setTriangleSetting} onTest={testTriangle}/>:interaction?.kind==='bubble-shooter'?<RatioBubbleShooter palette={interaction.palette} options={q.options} misses={bubbleMisses} locked={picked!==null||bubbleFiring} firing={bubbleFiring} lastShot={bubbleShot} onShoot={shootBubble}/>:interaction?.kind==='data-detective'?<DataCaseBoard {...interaction} options={q.options} misses={dataMisses} locked={picked!==null||dataFiring} firing={dataFiring} selected={dataSelected} onSolve={solveData}/>:interaction?.kind==='congruence-card'?<CongruenceCardGame {...interaction} options={q.options} misses={matchMisses} locked={picked!==null} firing={matchFiring} selected={matchSelected} onMatch={solveMatch}/>:interaction?.kind==='construction-lab'?<ConstructionLab {...interaction} options={q.options} misses={buildMisses} locked={picked!==null} firing={buildFiring} selected={buildSelected} onTest={testConstruction}/>:interaction?.kind==='expression-factory'?<ExpressionFactoryGame {...interaction} options={q.options} answer={q.answer} misses={factoryMisses} locked={picked!==null} firing={factoryFiring} selected={factorySelected} onProduce={produceExpression}/>:interaction?.kind==='exponent-tower'?<ExponentTowerGame {...interaction} options={q.options} answer={q.answer} misses={powerMisses} locked={picked!==null} firing={powerFiring} selected={powerSelected} clock={powerClock} onFire={firePower}/>:interaction?.kind==='quadrilateral-city'?<QuadrilateralCityGame {...interaction} options={q.options} answer={q.answer} misses={cityMisses} locked={picked!==null} firing={cityFiring} selected={citySelected} onBuild={buildCity}/>:interaction?.kind==='farm-builder'?<FarmBuilderGame {...interaction} options={q.options} answer={q.answer} misses={farmMisses} locked={picked!==null} firing={farmFiring} selected={farmSelected} onBuild={buildFarm}/>:interaction?.kind==='space-colony'?<SpaceColonyGame {...interaction} options={q.options} answer={q.answer} misses={colonyMisses} locked={picked!==null} firing={colonyFiring} selected={colonySelected} onDeploy={deployColony}/>:interaction?.kind==='mirror-quest'?<MirrorQuestGame {...interaction} options={q.options} answer={q.answer} misses={mirrorMisses} locked={picked!==null} firing={mirrorFiring} selected={mirrorSelected} onCast={castMirror}/>:q.visual&&<pre>{q.visual}</pre>;
  const showAnswerList=interaction?.kind!=='bubble-shooter'&&interaction?.kind!=='data-detective'&&interaction?.kind!=='congruence-card'&&interaction?.kind!=='construction-lab'&&interaction?.kind!=='expression-factory'&&interaction?.kind!=='exponent-tower'&&interaction?.kind!=='quadrilateral-city'&&interaction?.kind!=='farm-builder'&&interaction?.kind!=='space-colony'&&interaction?.kind!=='mirror-quest'&&interaction?.kind!=='integer-expedition'&&interaction?.kind!=='fraction-empire'&&interaction?.kind!=='equation-lock'&&interaction?.kind!=='angle-sniper'&&interaction?.kind!=='triangle-arena';
  const integratedArena=interaction?.kind==='congruence-card'||interaction?.kind==='construction-lab'||interaction?.kind==='expression-factory'||interaction?.kind==='exponent-tower'||interaction?.kind==='quadrilateral-city'||interaction?.kind==='farm-builder'||interaction?.kind==='space-colony'||interaction?.kind==='mirror-quest'||interaction?.kind==='integer-expedition'||interaction?.kind==='fraction-empire'||interaction?.kind==='equation-lock'||interaction?.kind==='angle-sniper'||interaction?.kind==='triangle-arena';
  const farmArena=interaction?.kind==='farm-builder';
  const hintControl=<><button className="hint" onClick={()=>setHint(v=>!v)}><Lightbulb/> {hint?'Hide clue':'Need a clue?'}</button>{hint&&<motion.p initial={{opacity:0,y:4}} animate={{opacity:1,y:0}} className="hint-text">Use the chapter rule, work it out step by step, then choose the option that matches your calculation.</motion.p>}</>;
  return <main className="game-page">
    <div className="game-top"><button onClick={()=>setScreen('map')}><ArrowLeft/> Exit</button><div><small>WORLD {w.id}</small><b>{w.game}</b></div><span aria-label={`${lives} lives`}><Heart fill="currentColor"/> {lives}</span></div>
    <div className={`game-shell ${showAnswerList?'':'activity-only'} ${integratedArena?'integrated-shell':''} ${farmArena?'farm-arena-shell':''}`}>
      <section className={`scene-panel ${integratedArena?'integrated-stage':''}`}>
        <Scene world={w.id} step={step} correct={correct} total={qs.length} shot={angleShot} trianglePulse={trianglePulse} bubbleShot={bubbleShot}/>
        {integratedArena?<div className="integrated-play"><div className="integrated-question"><small>{w.chapter.toUpperCase()} • ROUND {step+1}</small><h2>{q.prompt}</h2>{hintControl}</div><div className="integrated-activity">{activity}</div></div>:<div className="mission-copy"><small>{w.chapter.toUpperCase()}</small><h2>{q.prompt}</h2>{activity}{hintControl}</div>}
      </section>
      <section className="answer-panel"><div className="game-progress">{qs.map((_,i)=><i key={i} className={i<step?'past':i===step?'current':''}/>)}</div>{showAnswerList&&<><small>{q.interaction?'OR CHOOSE YOUR ANSWER':'CHOOSE YOUR ANSWER'}</small><div className="answers">{q.options.map((option,i)=>{const cls=picked===i?'selected':'';return <motion.button whileTap={{scale:.98}} className={cls} disabled={picked!==null||angleFiring||triangleFiring||bubbleFiring} key={option} onClick={()=>choose(i)}><span>{String.fromCharCode(65+i)}</span>{option}{picked===i&&<X/>}</motion.button>})}</div></>}<AnimatePresence>{picked!==null&&<motion.div className={`feedback ${isRight?'good':'bad'}`} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}><b>{feedbackTitle}</b><p>{isRight?'Nice work. Move ahead to the next mission.':'Good attempt. Review the rule and continue your journey.'}</p>{isRight&&angleMisses===0&&interaction?.kind==='angle-sniper'&&<em className="accuracy-bonus">ONE-SHOT BONUS • +50</em>}<button onClick={next}>{step===qs.length-1?'See results':'Next mission'} →</button></motion.div>}</AnimatePresence></section>
    </div>
    <AnimatePresence>{done&&<motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}}><motion.div className="result" initial={{scale:.8,y:30}} animate={{scale:1,y:0}}><div className="result-burst">🏆</div><small>WORLD COMPLETE</small><h1>{correct}/{qs.length} missions solved!</h1><div className="result-stars">{[0,1,2].map(n=><Star key={n} className={n<correct?'earned':''}/>)}</div><p>You earned <b>{correct*40} XP</b> and <b>{correct*15} coins</b>.</p><button className="primary" onClick={()=>setScreen('map')}>Continue journey</button><button className="secondary" onClick={retry}><RotateCcw/> Play again</button></motion.div></motion.div>}</AnimatePresence>
  </main>;
}
