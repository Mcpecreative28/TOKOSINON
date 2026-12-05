const blockedWords=["anjing","bangsat","bajingan","brengsek","kontol","memek","ngentot","ngentod","jancuk","jancok","asu","babi","tolol","goblok","idiot","fuck","shit","bitch","asshole"];
function normalize(value:string){
 return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[@4]/g,"a").replace(/[!1|]/g,"i").replace(/[3]/g,"e").replace(/[0]/g,"o").replace(/[5$]/g,"s").replace(/[7]/g,"t").replace(/[^a-z0-9]+/g," ");
}
export function findBlockedWord(value:string){
 const normalized=normalize(value);
 return blockedWords.find(word=>new RegExp(`(^| )${word.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}($| )`).test(normalized))??null;
}
