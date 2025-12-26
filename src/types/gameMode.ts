import { BaseTimestamps } from "@/types/base";

export interface DifficultyWeight {
  difficultyId: string;
  weight: number;
}

export interface SceneQueryConfig {
  count: number;
  showId?: string;
  regionId?: string;
  prefectureId?: string;
  cityId?: string;
  difficultyWeights: DifficultyWeight[]
}

export interface GameModeBase {
  id: string;
  title: string;
  description?: string | null;
  playTimeEstimateMinutes?: number | null;
  order: number;
  sceneQueryConfig: SceneQueryConfig
}

export interface GameMode extends GameModeBase, Partial<BaseTimestamps> { }