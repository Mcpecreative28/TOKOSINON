import type {ReactNode} from "react";
function inline(text:string):ReactNode[]{
 const pattern=/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~|\|\|[^|\n]+\|\||`[^`\n]+`)/g;
 return text.split(pattern).filter(Boolean).map((part,index)=>{
  if(part.startsWith("**")) return <strong key={index}>{part.slice(2,-2)}</strong>;
  if(part.startsWith("*")) return <strong key={index}>{part.slice(1,-1)}</strong>;
  if(part.startsWith("_")) return <em key={index}>{part.slice(1,-1)}</em>;
  if(part.startsWith("~")) return <del key={index}>{part.slice(1,-1)}</del>;
  if(part.startsWith("||")) return <span className="rich-spoiler" key={index}>{part.slice(2,-2)}</span>;
  if(part.startsWith("`")) return <code key={index}>{part.slice(1,-1)}</code>;
  return part;
 });
}
export function RichText({content}:{content:string}){
 const lines=content.split(/\r?\n/);
 const output:ReactNode[]=[];
 let list:ReactNode[]=[];
 const flush=()=>{if(list.length){output.push(<ul className="rich-list" key={"list-"+output.length}>{list}</ul>);list=[];}};
 for(const [index,line] of lines.entries()){
  const bullet=line.match(/^\s*[-*+]\s+(.+)$/);
  const numbered=line.match(/^\s*\d+[.)]\s+(.+)$/);
  if(bullet||numbered){list.push(<li key={index}>{inline((bullet??numbered)![1])}</li>);continue;}
  flush();
  if(!line.trim()){output.push(<br key={index}/>);continue;}
  const heading=line.match(/^(#{1,3})\s+(.+)$/);
  if(heading){const Tag=heading[1].length===1?"h3":heading[1].length===2?"h4":"h5";output.push(<Tag key={index}>{inline(heading[2])}</Tag>);continue;}
  if(line.startsWith("> ")){output.push(<blockquote key={index}>{inline(line.slice(2))}</blockquote>);continue;}
  output.push(<p key={index}>{inline(line)}</p>);
 }
 flush();
 return <div className="rich-text">{output}</div>;
}
