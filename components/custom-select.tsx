"use client";

import {useEffect,useId,useRef,useState} from "react";
import {Check,ChevronDown} from "lucide-react";

export type SelectOption={value:string;label:string};

type CustomSelectProps={
  options:SelectOption[];
  value?:string;
  defaultValue?:string;
  onValueChange?:(value:string)=>void;
  name?:string;
  id?:string;
  disabled?:boolean;
  ariaLabel?:string;
};

export function CustomSelect({options,value,defaultValue,onValueChange,name,id,disabled=false,ariaLabel}:CustomSelectProps) {
  const generatedId=useId();
  const listId=(id??generatedId)+"-listbox";
  const rootRef=useRef<HTMLDivElement>(null);
  const triggerRef=useRef<HTMLButtonElement>(null);
  const optionRefs=useRef<Array<HTMLButtonElement|null>>([]);
  const [internalValue,setInternalValue]=useState(defaultValue??options[0]?.value??"");
  const [open,setOpen]=useState(false);
  const [activeIndex,setActiveIndex]=useState(0);
  const selectedValue=value??internalValue;
  const selected=options.find(option=>option.value===selectedValue)??options[0];

  useEffect(()=>{
    function closeOutside(event:PointerEvent) {
      if(rootRef.current&&!rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown",closeOutside);
    return ()=>document.removeEventListener("pointerdown",closeOutside);
  },[]);

  useEffect(()=>{
    if(open) optionRefs.current[activeIndex]?.focus();
  },[open,activeIndex]);

  function choose(nextValue:string) {
    if(value===undefined) setInternalValue(nextValue);
    onValueChange?.(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function moveActive(direction:number) {
    if(!options.length) return;
    setActiveIndex(current=>(current+direction+options.length)%options.length);
  }

  function handleTriggerKey(event:React.KeyboardEvent<HTMLButtonElement>) {
    if(event.key==="ArrowDown"||event.key==="ArrowUp") {
      event.preventDefault();
      const selectedIndex=Math.max(0,options.findIndex(option=>option.value===selectedValue));
      setActiveIndex(event.key==="ArrowDown"?selectedIndex:Math.max(0,selectedIndex));
      setOpen(true);
    } else if(event.key==="Enter"||event.key===" ") {
      event.preventDefault();
      setActiveIndex(Math.max(0,options.findIndex(option=>option.value===selectedValue)));
      setOpen(current=>!current);
    }
  }

  function handleOptionKey(event:React.KeyboardEvent<HTMLButtonElement>) {
    if(event.key==="ArrowDown"||event.key==="ArrowUp") {
      event.preventDefault();
      moveActive(event.key==="ArrowDown"?1:-1);
    } else if(event.key==="Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if(event.key==="End") {
      event.preventDefault();
      setActiveIndex(options.length-1);
    } else if(event.key==="Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  return <div className="custom-select" ref={rootRef}>
    {name?<input type="hidden" name={name} value={selectedValue}/>:null}
    <button ref={triggerRef} id={id} className="custom-select-trigger" type="button" disabled={disabled||options.length===0}
      aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open} aria-controls={listId}
      onClick={()=>{setActiveIndex(Math.max(0,options.findIndex(option=>option.value===selectedValue)));setOpen(current=>!current);}}
      onKeyDown={handleTriggerKey}>
      <span>{selected?.label??"Pilih..."}</span>
      <ChevronDown size={16} aria-hidden="true"/>
    </button>
    {open?<div className="custom-select-menu" id={listId} role="listbox" aria-label={ariaLabel??"Pilihan"}>
      {options.map((option,index)=><button key={option.value} ref={node=>{optionRefs.current[index]=node;}}
        type="button" role="option" aria-selected={option.value===selectedValue}
        className={option.value===selectedValue?"custom-select-option is-selected":"custom-select-option"}
        onClick={()=>choose(option.value)} onKeyDown={handleOptionKey}>
        <span>{option.label}</span>{option.value===selectedValue?<Check size={15}/>:null}
      </button>)}
    </div>:null}
  </div>;
}
