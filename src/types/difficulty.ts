import { BaseTimestamps } from "@/types/base";

export interface DifficultyBase {
  id: string;
  name: string;
  colorCode?: string;
}

export interface Difficulty extends DifficultyBase, Partial<BaseTimestamps> {
  description?: string;
  multiplier?: number;
}
