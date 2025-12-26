import { BaseTimestamps } from "@/types/base";
import { ShowBase } from "@/types/show";
import { DifficultyBase } from "@/types/difficulty";
import { City } from "@/types/city";
import { Prefecture } from "@/types/prefecture";
import { Region } from "@/types/region";

export interface SceneBase {
  id: string;
  name: string;
  description?: string | null;
  latitude: number;
  longitude: number;
}

export interface SceneRelations {
  show?: ShowBase | null;
  difficulty?: DifficultyBase | null;
  city?: City | null;
  prefecture?: Prefecture | null;
  region?: Region | null;
}

export interface SceneImage {
  id: string;
  path: string;
  alt?: string | null;
  url?: string | null;
}

export interface SceneImagePair {
  id: string;
  snippetPath: string;
  referencePath: string;
  snippetUrl?: string | null;
  referenceUrl?: string | null;
}

export interface SceneMeta {
  imagePairs?: SceneImagePair
}

export interface Scene
  extends SceneBase,
  SceneMeta,
  SceneRelations,
  Partial<BaseTimestamps> { }
