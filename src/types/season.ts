import { BaseTimestamps } from "@/types/base";

export interface Season extends Partial<BaseTimestamps> {
  id: string;
  name: string;
  year: number;
  quarter: string;
}
