import {club} from "./database.js";
export const SLOT_COUNT=5;
const LEGACY="andercarrera-v01",PREFIX="andercarrera-career-v1-";
function key(i){if(!Number.isInteger(i)||i<0||i>=SLOT_COUNT)throw Error("Slot inválido.");return PREFIX+(i+1);}
function valid(s){return s?.version===1&&typeof s.name==="string"&&!!club(s.team)&&Number.isInteger(s.round)&&s.round>=0&&s.round<=38&&Array.isArray(s.results)&&Array.isArray(s.fixtures?.A)&&Array.isArray(s.fixtures?.B)&&s.tactics&&s.fitness&&s.morale;}
export function readSlot(storage,i){const raw=storage.getItem(key(i));if(raw===null)return null;const record=JSON.parse(raw);if(!valid(record?.career))throw Error("Arquivo de carreira inválido.");return record;}
export function writeSlot(storage,i,career,now=new Date().toISOString()){if(!valid(career))throw Error("Carreira inválida.");const raw=JSON.stringify({schema:1,savedAt:now,career});storage.setItem(key(i),raw);return now;}
export function removeSlot(storage,i){storage.removeItem(key(i));}
export function migrateLegacy(storage){const raw=storage.getItem(LEGACY);if(raw===null)return false;const old=JSON.parse(raw);if(!valid(old))throw Error("Não foi possível migrar a carreira antiga. Ela foi preservada.");const existing=readSlot(storage,0);if(existing===null){writeSlot(storage,0,old);const copied=readSlot(storage,0);if(!copied||JSON.stringify(copied.career)!==JSON.stringify(old))throw Error("Falha ao verificar a cópia da carreira antiga.");}else if(JSON.stringify(existing.career)!==JSON.stringify(old)){throw Error("Há uma carreira antiga e outra no slot 1. Ambas foram preservadas.");}storage.removeItem(LEGACY);return true;}
export function slotSummaries(storage){return Array.from({length:SLOT_COUNT},(_,i)=>{try{return {i,record:readSlot(storage,i),error:null};}catch(e){return {i,record:null,error:"Não foi possível ler este slot."};}});}
