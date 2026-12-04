"use client";

import {useEffect,useRef,useState} from "react";
import {Volume2,VolumeX} from "lucide-react";

type AudioContextWindow=Window & {webkitAudioContext?:typeof AudioContext};

function createLoFiLoop(context:AudioContext){
  const duration=8;
  const buffer=context.createBuffer(1,context.sampleRate*duration,context.sampleRate);
  const samples=buffer.getChannelData(0);
  const chords=[[130.81,164.81,196,246.94],[110,130.81,164.81,196],[87.31,130.81,174.61,220],[98,146.83,196,246.94]];
  for(let i=0;i<samples.length;i++){
    const time=i/context.sampleRate;
    const chordIndex=Math.floor(time/2)%chords.length;
    const nextChord=(chordIndex+1)%chords.length;
    const position=(time%2)/2;
    const blend=Math.max(0,(position-.82)/.18);
    const envelope=Math.min(1,position/.08,(1-position)/.08);
    let pad=0;
    for(let note=0;note<4;note++){
      const frequency=chords[chordIndex][note]*(1-blend)+chords[nextChord][note]*blend;
      pad+=Math.sin(2*Math.PI*frequency*time)*(.012-note*.0015);
    }
    samples[i]=pad*Math.max(.25,envelope)+(Math.random()-.5)*.0025;
  }
  const addHit=(start:number,length:number,render:(time:number)=>number)=>{
    const first=Math.floor(start*context.sampleRate);
    const last=Math.min(samples.length,first+Math.floor(length*context.sampleRate));
    for(let i=first;i<last;i++) samples[i]+=render((i-first)/context.sampleRate);
  };
  for(let beat=0;beat<16;beat++){
    const start=beat*.5;
    if(beat%2===0)addHit(start,.32,time=>Math.sin(2*Math.PI*(78-38*time/.32)*time)*Math.exp(-time*17)*.28);
    if(beat%4===1||beat%4===3)addHit(start,.16,time=>(Math.random()*2-1)*Math.exp(-time*34)*.055);
    addHit(start+.25,.045,time=>(Math.random()*2-1)*Math.exp(-time*95)*.022);
  }
  return buffer;
}

export function AudioToggle(){
  const contextRef=useRef<AudioContext|null>(null);
  const [playing,setPlaying]=useState(false);

  useEffect(()=>()=>{void contextRef.current?.close();},[]);

  async function toggle(){
    if(contextRef.current){
      if(contextRef.current.state==="running"){await contextRef.current.suspend();setPlaying(false);}
      else{await contextRef.current.resume();setPlaying(true);}
      return;
    }
    const AudioContextClass=window.AudioContext||(window as AudioContextWindow).webkitAudioContext;
    if(!AudioContextClass)return;
    const context=new AudioContextClass();
    contextRef.current=context;
    const source=context.createBufferSource();
    const filter=context.createBiquadFilter();
    const volume=context.createGain();
    source.buffer=createLoFiLoop(context);
    source.loop=true;
    filter.type="lowpass";
    filter.frequency.value=1250;
    volume.gain.value=.42;
    source.connect(filter);
    filter.connect(volume);
    volume.connect(context.destination);
    source.start();
    await context.resume();
    setPlaying(true);
  }

  return <button className={playing?"audio-toggle is-playing":"audio-toggle"} type="button" onClick={()=>void toggle()} aria-label={playing?"Matikan musik":"Nyalakan musik"} aria-pressed={playing}>
    {playing?<Volume2 size={16}/>:<VolumeX size={16}/>}
    <span>{playing?"SOUND ON":"SOUND OFF"}</span>
    <i aria-hidden="true"/>
  </button>;
}
