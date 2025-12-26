import { BaseTimestamps } from "@/types/base";
import { DifficultyBase } from "@/types/difficulty";
import { Season } from "@/types/season";
import { Genre } from "@/types/genre";

export interface ShowBase {
  id: string;
  title: string;
  alternativeTitle?: string | null;
}

export interface ShowRelations {
  difficulty?: DifficultyBase | null;
  season?: Season | null;
  genres?: Genre[] | null;
}

export interface ShowMeta {
  cover?: string | null;
  synopsis?: string | null;
  type?: "Series" | "Movie" | null;
}

export interface Show
  extends ShowBase,
  ShowMeta,
  ShowRelations,
  Partial<BaseTimestamps> { }
