import { BaseTimestamps } from "@/types/base";
import { Region } from "@/types/region";

export interface Prefecture extends Partial<BaseTimestamps> {
  id: string;
  name: string;
  region: Region;
}
