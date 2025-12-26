import { BaseTimestamps } from "@/types/base";

export interface Region extends Partial<BaseTimestamps> {
  id: string;
  name: string;
}
