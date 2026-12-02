import type { Employee } from "../types";
import { makeEmployee } from "./sampleData";
export function simplyBeautyEmployees(): Employee[] {
  return [
    makeEmployee("sb-1", "Đào Thanh Thuỷ", "VOLLZEIT", 112),
    makeEmployee("sb-2", "Nguyễn Văn Long", "TEILZEIT", 48),
    makeEmployee("sb-3", "Đặng Thị Huyền", "TEILZEIT", 48),
    makeEmployee("sb-4", "Nguyễn Hải Vân", "TEILZEIT", 40),
    makeEmployee("sb-5", "Nguyễn Thị Kim Oanh", "TEILZEIT", 60),
  ];
}
