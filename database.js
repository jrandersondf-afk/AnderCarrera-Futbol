import {regionalClubs} from "./regional-data.js";
// Clubes participantes em 2026. Força inicial estimada a partir da posição final/próxima do fim, não atributo oficial.
// Fontes: https://www.cbf.com.br/futebol-brasileiro/tabelas/campeonato-brasileiro/serie-a/2026
// https://jogosfutebol.com.br/campeonatos/brasileirao-serie-b/2026
const a=["Flamengo","Palmeiras","Cruzeiro","Fluminense","Athletico-PR","Bahia","Santos","Atlético-MG","Red Bull Bragantino","Vasco da Gama","São Paulo","Coritiba","Vitória","Corinthians","Mirassol","Botafogo","Internacional","Grêmio","Remo","Chapecoense"];
const b=["Novorizontino","Juventude","Vila Nova","Fortaleza","Criciúma","Atlético-GO","CRB","Goiás","Sport","Operário-PR","São Bernardo","Botafogo-SP","Athletic Club","Cuiabá","Náutico","Ceará","Avaí","Londrina","América-MG","Ponte Preta"];
export const clubs=[...a.map((name,i)=>({id:"A"+i,name,league:"A",rating:Math.round(86-i*.85)})),...b.map((name,i)=>({id:"B"+i,name,league:"B",rating:Math.round(76-i*.8)}))];
export const club=id=>clubs.find(c=>c.id===id)||regionalClubs.find(c=>c.id===id);
export const defaults={formation:"4-2-3-1",mentality:50,press:55,line:50,pace:55};
export const label=l=>"Brasileirão Série "+l;