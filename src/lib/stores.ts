import type { Employee, Schedule } from "../types";
import { type WeekdayKey } from "./demand";
import { type DemandBand, type StaffingRule } from "./staffing";
import { type WorkHoursConfig } from "./workHours";
import { simplyBeautyEmployees } from "./restaurantData";
export type StoreConfig = { id:string; name:string; shortName:string; address:string; sampleEmployees:()=>Employee[]; workHours?:WorkHoursConfig; notes?:string; demandProfile?:readonly DemandBand[]; dayWeights:Record<WeekdayKey,number>; staffingRules:readonly StaffingRule[] };
const dayWeights: Record<WeekdayKey,number> = {monday:1,tuesday:1,wednesday:1.15,thursday:1.15,friday:1.15,saturday:1,sunday:0.8};
const open = [{startMinutes:600,endMinutes:1200}];
const saturday = [{startMinutes:600,endMinutes:1080}];
const demandProfile: DemandBand[] = [
 {startMinutes:0,endMinutes:840,level:0.75,label:"Ngoài cao điểm"},
 {startMinutes:840,endMinutes:1080,level:1.5,label:"Cao điểm 14:00–18:00"},
 {startMinutes:1080,endMinutes:1440,level:0.8,label:"Cuối ngày"},
];
export const STORES: StoreConfig[] = [{
 id:"simply-beauty", name:"Simply Beauty", shortName:"Simply Beauty",
 address:"Kronenstr. 7, 70173 Stuttgart", sampleEmployees:simplyBeautyEmployees,
 workHours:{dayWeights,perWeekday:{monday:open,tuesday:open,wednesday:open,thursday:open,friday:open,saturday,sunday:[]},holiday:open,closedWeekdays:{monday:false,tuesday:false,wednesday:false,thursday:false,friday:false,saturday:false,sunday:true}},
 demandProfile,dayWeights,staffingRules:[],notes:"Giờ làm: Thứ 2–Thứ 6 10:00–20:00, Thứ 7 10:00–18:00. Cao điểm Thứ 2, 4, 5, 6 từ 14:00–18:00. Chủ ở tiệm 24/7 và không tính vào danh sách nhân viên."
}];
export const DEFAULT_STORE_ID = STORES[0].id;
const STORE_KEY="simply-beauty-app:store";
export function loadStoreId(){try{const s=localStorage.getItem(STORE_KEY);if(s&&STORES.some(x=>x.id===s))return s;}catch{} return DEFAULT_STORE_ID;}
export function saveStoreId(id:string){try{localStorage.setItem(STORE_KEY,id);}catch{}}
export function storeById(id:string){return STORES.find(s=>s.id===id)??STORES[0];}
export function withSharedPersonDefaults(e:Employee[]){return e;}
export function initialScheduleFor(store:StoreConfig):Schedule{return {companyName:store.name,address:store.address,year:2026,month:11,workHours:structuredClone(store.workHours!),dateOverrides:[],employees:store.sampleEmployees(),shifts:[]};}
