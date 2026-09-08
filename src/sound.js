import {Howl,Howler} from 'howler';
// Original synthesized ambience; no third-party recordings, no network audio requests.
function wav(seconds,fn){
  const rate=22050,n=Math.floor(rate*seconds),buffer=new ArrayBuffer(44+n*2),v=new DataView(buffer);
  function str(offset,s){for(let i=0;i<s.length;i++)v.setUint8(offset+i,s.charCodeAt(i));}
  str(0,'RIFF');v.setUint32(4,36+n*2,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,fn(i/rate,i/n)))*32767,true);
  let binary='';for(const byte of new Uint8Array(buffer))binary+=String.fromCharCode(byte);
  return 'data:audio/wav;base64,'+btoa(binary);
}
export function createSound(){
  const ambience=new Howl({src:[wav(4,t=>(Math.sin(t*2*Math.PI*110)*.025+Math.sin(t*2*Math.PI*164.75)*.012)*(.5+.5*Math.sin(t*Math.PI/2)**2))],format:['wav'],loop:true,volume:.6});
  const note=new Howl({src:[wav(.6,t=>(Math.sin(2*Math.PI*659.25*t)+.4*Math.sin(2*Math.PI*987.77*t))*Math.exp(-8*t)*.15)],format:['wav'],volume:.55});
  let enabled=false;
  return {toggle(){enabled=!enabled;if(enabled){Howler.ctx?.resume();ambience.play();note.play();}else ambience.pause();return enabled;},chime(){if(enabled)note.play();},suspend(){ambience.pause();},resume(){if(enabled&&!ambience.playing())ambience.play();}};
}
