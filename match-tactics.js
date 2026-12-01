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
const backs=t=>Number(t.formation[0])||4;
export function defensiveExposure(t,energy=100){return clamp(.10+(t.mentality/100)*.38+(t.line/100)*.30+(t.width/100)*.10+(t.pace/100)*.10+(4-backs(t))*.065+(100-energy)*.002-.08*(1-t.press/100),.08,.98);}
export function tacticalAI(m,side,rating,otherRating,opponent){const lead=side==="h"?m.hg-m.ag:m.ag-m.hg,energy=side==="h"?m.fh:m.fa,opp=normalizeTactics(opponent||m[side==="h"?"at":"ht"]),risk=defensiveExposure(opp),diff=rating-otherRating;let style=diff>9?"tiki":diff< -7?"counter":rating>81?"gegen":"balanced";
if(risk>.66)style="counter";else if(opp.style==="park"&&diff>=-4)style="tiki";else if(opp.control>80&&energy>72&&diff>=-5)style="balanced";
if(lead>0&&m.minute>=58)style=risk>.58?"counter":m.minute>=78&&lead===1?"park":"defend";
if(lead<0&&m.minute>=55){style=risk>.66&&m.minute<82?"counter":m.minute>=78&&(lead<=-2||m.minute>=85)?"attack":m.minute>=70?"high":"direct";}
if(energy<58&&style==="gegen")style="defend";const t=preset(style);if(style==="balanced"&&opp.control>80&&energy>72){t.press=68;t.line=47;t.width=48;}if(energy<72){t.press=Math.min(t.press,Math.max(35,energy-12));t.pace=Math.min(t.pace,Math.max(44,energy));}return t;}
export function possessionShare(h,a,hr,ar,fh,fa){return clamp(.515+(hr-ar)*.0036+(h.control-a.control)*.0019+(h.press*fh/100-a.press*fa/100)*.0008-(h.direct-a.direct)*.00085,.28,.72);}
export function turnoverChance(t,o,fit,ofit){return clamp(.39+(t.direct-50)*.0014+(t.pace-50)*.0013-(t.control-50)*.0016+(o.press-50)*.0017*(ofit/100)+(100-fit)*.0017+(defensiveExposure(t,fit)-.5)*.10,.20,.72);}
export function counterThreat(t,o,fitness,oppFitness,advanced){const exposure=defensiveExposure(o,oppFitness);return clamp((.09+exposure*.51+(t.direct/100)*.22+(t.pace/100)*.15)*(.72+fitness*.0028)*(advanced?1:.48),.06,.91);}
export function opportunity(t,o,diff,fitness,home,transition,oppFitness=100){const risk=defensiveExposure(o,oppFitness),block=1-risk,organized=.222+diff*.0025+(t.mentality-50)*.00060+(t.pace-50)*.00030+(t.control-50)*.00040+(t.width-50)*.00018-(o.press-50)*.00035-block*.11;const counter=transition?(risk*.22+(t.direct/100)*.085+(t.pace/100)*.045):0;return clamp((organized+counter)*(home?1.04:1)*(.72+fitness*.0028),.055,.62);}
export function shotQuality(t,o,diff,fitness,transition,oppFitness=100){const risk=defensiveExposure(o,oppFitness),organized=.107+diff*.00165+(t.control-50)*.00022+(t.mentality-50)*.00012+(risk-.5)*.035+(fitness-80)*.00050;const counter=transition?risk*.078+(t.direct/100)*.023:0;return clamp(organized+counter,.045,.29);}
export function fatigueCost(t){return .040+t.press*.00165+t.pace*.00070+t.line*.00025+Math.max(0,t.mentality-65)*.00075;}
