// Tactical presets are game-balancing parameters, not official club strategies.
export const PRESETS={
balanced:{name:"Equilibrado",desc:"Equilíbrio entre defesa, posse e ataque.",formation:"4-2-3-1",mentality:50,press:55,line:50,pace:55,control:50,direct:50,width:55},
gegen:{name:"Gegenpressing",desc:"Pressão imediata após perder a bola; desgaste elevado.",formation:"4-3-3",mentality:72,press:94,line:77,pace:83,control:55,direct:64,width:66},
park:{name:"Retranca",desc:"Bloco baixo, proteção da área e poucas investidas.",formation:"5-3-2",mentality:15,press:26,line:17,pace:33,control:30,direct:76,width:33},
tiki:{name:"Tiki-taka",desc:"Passes curtos, triangulações e controle da posse.",formation:"4-3-3",mentality:61,press:68,line:68,pace:49,control:94,direct:14,width:60},
counter:{name:"Contra-ataque",desc:"Bloco compacto e transições rápidas nas costas da defesa.",formation:"4-2-3-1",mentality:39,press:42,line:30,pace:86,control:30,direct:94,width:65},
direct:{name:"Jogo direto",desc:"Progressão vertical e bolas longas.",formation:"4-4-2",mentality:63,press:54,line:47,pace:82,control:24,direct:96,width:73},
attack:{name:"Ataque total",desc:"Muitos jogadores à frente; risco elevado de contra-ataque.",formation:"3-5-2",mentality:96,press:79,line:86,pace:88,control:52,direct:70,width:82},
defend:{name:"Bloco médio",desc:"Linhas próximas, pressão moderada e cobertura defensiva.",formation:"4-4-2",mentality:32,press:47,line:42,pace:44,control:48,direct:52,width:42},
high:{name:"Linha alta",desc:"Comprime o campo adversário, com risco nas costas.",formation:"4-3-3",mentality:76,press:84,line:94,pace:70,control:65,direct:45,width:66}
};
export const tacticKeys=["mentality","press","line","pace","control","direct","width"];
export const tacticLabels={mentality:"Mentalidade ofensiva",press:"Pressão",line:"Linha defensiva",pace:"Ritmo",control:"Posse / passes curtos",direct:"Verticalidade",width:"Amplitude"};
export function normalizeTactics(t={}){const base=PRESETS.balanced;const out={formation:base.formation,style:PRESETS[t.style]?t.style:t.style==="custom"?"custom":"balanced"};for(const k of tacticKeys)out[k]=Number.isFinite(t[k])?Math.max(0,Math.min(100,t[k])):base[k];if(["4-2-3-1","4-3-3","4-4-2","3-5-2","5-3-2"].includes(t.formation))out.formation=t.formation;if(!t.style&&tacticKeys.some(k=>out[k]!==base[k]))out.style="custom";return out;}
export function preset(id,formation){const p=PRESETS[id]||PRESETS.balanced;return normalizeTactics({...p,style:PRESETS[id]?id:"balanced",formation:formation||p.formation});}
export function tacticName(t){return PRESETS[t?.style]?.name||(t?.style==="custom"?"Personalizada":"Equilibrado");}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function tacticalAI(m,side,rating,otherRating){const lead=side==="h"?m.hg-m.ag:m.ag-m.hg,energy=side==="h"?m.fh:m.fa;let style=rating-otherRating>10?"tiki":rating-otherRating< -9?"counter":rating>79?"gegen":"balanced";if(m.minute>=72&&lead<0)style="attack";else if(m.minute>=52&&lead<0)style="high";else if(m.minute>=70&&lead>0)style=lead===1?"park":"defend";else if(m.minute>=55&&lead>0)style="defend";const t=preset(style);if(energy<65){t.press=Math.min(t.press,48);t.pace=Math.min(t.pace,65);}return t;}
export function possessionShare(h,a,hr,ar,fh,fa){return clamp(.51+(hr-ar)*.004+(h.control-a.control)*.0024+(h.press*fh/100-a.press*fa/100)*.0012-(h.direct-a.direct)*.0011,.24,.76);}
export function opportunity(t,o,diff,fitness,home,transition){const counter=transition*(t.direct/100)*(o.line/100)*.11;const press=t.press/100*(fitness/100)*(1-o.control/140)*.045;const creation=.155+diff*.002+(t.mentality-50)*.0011+(t.pace-50)*.0007+(t.control-50)*.00045+(t.width-50)*.0003+counter+press-(50-o.line)*.0006-(50-o.mentality)*.0006;return clamp(creation*(home?1.06:1)*(.65+fitness*.0035),.055,.43);}
export function shotQuality(t,o,diff,fitness,transition){return clamp(.125+diff*.0018+(t.mentality-50)*.00045+(t.control-50)*.00035+(o.line-50)*.00055+(o.mentality-50)*.0006+transition*t.direct*o.line*.000009+(fitness-75)*.00065,.045,.36);}
export function fatigueCost(t){return .045+t.press*.0019+t.pace*.00075+t.line*.0003;}
