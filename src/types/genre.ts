import { BaseTimestamps } from "@/types/base";

export interface Genre extends Partial<BaseTimestamps> {
  id: string;
  name: string;
  description?: string;
}
