import { BaseTimestamps } from "@/types/base";
import { Prefecture } from "@/types/prefecture";

export interface City extends Partial<BaseTimestamps> {
  id: string;
  name: string;
  prefecture: Prefecture;
}
