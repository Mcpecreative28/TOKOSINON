"use client";

import {useEffect,useRef,useState} from "react";
import {Volume2,VolumeX} from "lucide-react";

type AudioContextWindow=Window & {webkitAudioContext?:typeof AudioContext};

export function AudioToggle(){
  const contextRef=useRef<AudioContext|null>(null);
  const intervalRef=useRef<number|undefined>(undefined);
  const [playing,setPlaying]=useState(false);

  useEffect(()=>()=>{if(intervalRef.current) window.clearInterval(intervalRef.current);void contextRef.current?.close();},[]);

  async function toggle(){
    if(contextRef.current){
      if(contextRef.current.state==="running"){await contextRef.current.suspend();setPlaying(false);}
      else{await contextRef.current.resume();setPlaying(true);}
      return;
    }
    const AudioContextClass=window.AudioContext||(window as AudioContextWindow).webkitAudioContext;
    if(!AudioContextClass) return;
    const context=new AudioContextClass();
    contextRef.current=context;
    const master=context.createGain();
    master.gain.value=.16;
    master.connect(context.destination);
    const filter=context.createBiquadFilter();
    filter.type="lowpass";
    filter.frequency.value=1100;
    filter.connect(master);
    const notes=[130.81,164.81,196,246.94];
    const oscillators=notes.map((frequency,index)=>{
      const oscillator=context.createOscillator();
      const gain=context.createGain();
      oscillator.type=index===0?"sine":"triangle";
      oscillator.frequency.value=frequency;
      oscillator.detune.value=index===3?4:-3;
      gain.gain.value=index===0?.035:.012;
      oscillator.connect(gain);
      gain.connect(filter);
      oscillator.start();
      return oscillator;
    });
    const progression=[[130.81,164.81,196,246.94],[110,146.83,164.81,220],[87.31,130.81,174.61,207.65],[98,146.83,196,233.08]];
    let chord=0;
    intervalRef.current=window.setInterval(()=>{
      chord=(chord+1)%progression.length;
      progression[chord].forEach((frequency,index)=>{
        oscillators[index].frequency.setTargetAtTime(frequency,context.currentTime,1.8);
      });
    },9000);
    const noiseBuffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
    const noiseData=noiseBuffer.getChannelData(0);
    for(let i=0;i<noiseData.length;i++) noiseData[i]=(Math.random()*2-1)*.12;
    const noise=context.createBufferSource();
    const noiseFilter=context.createBiquadFilter();
    const noiseGain=context.createGain();
    noise.buffer=noiseBuffer;
    noise.loop=true;
    noiseFilter.type="lowpass";
    noiseFilter.frequency.value=650;
    noiseGain.gain.value=.045;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start();
    await context.resume();
    setPlaying(true);
  }

  return <button className={playing?"audio-toggle is-playing":"audio-toggle"} type="button" onClick={()=>void toggle()} aria-label={playing?"Matikan musik":"Nyalakan musik"} aria-pressed={playing}>
    {playing?<Volume2 size={16}/>:<VolumeX size={16}/>}
    <span>{playing?"SOUND ON":"SOUND OFF"}</span>
    <i aria-hidden="true"/>
  </button>;
}
