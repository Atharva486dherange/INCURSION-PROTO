import { useEffect, useState } from "react";
const controls = [
  {id:"contrast", names:["Contrast","कंट्रास्ट","कॉन्ट्रास्ट"], min:100,max:175,step:25,default:100},
  {id:"large", names:["Text size","अक्षर आकार","अक्षर आकार"], min:100,max:175,step:25,default:100},
  {id:"spacing", names:["Letter spacing","अक्षर अंतर","अक्षर अंतर"], min:0,max:12,step:2,default:0},
  {id:"leading", names:["Line height","पंक्ति ऊँचाई","ओळीची उंची"], min:160,max:220,step:15,default:160},
  {id:"saturation", names:["Colour saturation","रंग संतृप्ति","रंग संपृक्तता"], min:0,max:100,step:25,default:100},
] as const;
export const levelIds: readonly string[] = controls.map(c=>c.id);
export const levelsKey="nagriksetu_reading_levels_v1";
function loadLevels() {
  let saved: Record<string,number> = {};
  let legacy: string[] = [];
  try { saved=JSON.parse(localStorage.getItem(levelsKey)||"{}") || {}; legacy=JSON.parse(localStorage.getItem("nagriksetu_reading_settings_v1")||"[]"); } catch { /* default values */ }
  const previous:Record<string,number>={contrast:150,large:125,spacing:8,leading:190,saturation:0};
  return Object.fromEntries(controls.map(c=>{
    const v=saved[c.id] ?? (Array.isArray(legacy)&&legacy.includes(c.id)?previous[c.id]:c.default);
    return [c.id,Number.isFinite(v)?Math.max(c.min,Math.min(c.max,v)):c.default];
  }));
}
export function ReadingLevels({languageIndex}:{languageIndex:number}) {
  const [values,setValues]=useState(loadLevels);
  useEffect(()=>{
    function reset(){setValues(Object.fromEntries(controls.map(c=>[c.id,c.default])));}
    window.addEventListener("reading:reset",reset);return ()=>window.removeEventListener("reading:reset",reset);
  },[]);
  useEffect(()=>{
    const root=document.documentElement;
    for(const c of controls)root.style.setProperty("--reading-"+c.id,c.id==="spacing"?values[c.id]/100+"em":c.id==="leading"?String(values[c.id]/100):values[c.id]+"%");
    root.dataset.readingLevels=controls.filter(c=>values[c.id]!==c.default).map(c=>c.id).join(" ");
    try{localStorage.setItem(levelsKey,JSON.stringify(values));}catch{/* local session */}
  },[values]);
  return <div className="reading-levels">{controls.map(c=><label key={c.id} htmlFor={"reading-" + c.id}><span>{c.names[languageIndex]} <span aria-hidden="true">{values[c.id]}%</span></span>
    <input id={"reading-" + c.id} type="range" min={c.min} max={c.max} step={c.step} value={values[c.id]} aria-valuetext={values[c.id]+"%"} onChange={e=>setValues({...values,[c.id]:Number(e.target.value)})}/></label>)}</div>;
}
