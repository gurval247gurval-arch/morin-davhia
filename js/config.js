// js/config.js — Тоглоомын бүх тохируулах утга (Unity-гийн GameConfig.cs-тэй ижил)
"use strict";

// =====================================================================
// GameConfig — Unity хувилбарын GameConfig.cs-тэй ижил утгууд
// =====================================================================
const CFG = {
  PlayerX: -5, GroundY: -3, Gravity: 40, JumpVelocity: 14, FastFallVelocity: 22,
  StartLives: 3, MaxLives: 5, HitInvulnerability: 1.5, AiragBoostDuration: 3, BoostSpeedMultiplier: 1.25,
  SpawnMargin: 2.5, SeenTimeToImpact: 1.2, MilestoneEvery: 500, MilestoneBonus: 100,
  WindowSeconds: 30, MinWindowSeconds: 5, DifficultySmoothing: 0.03,
  CoinChance: 0.45, HadagChance: 0.012, AiragChance: 0.04, IngotChance: 0.006, ShowDebugOverlay: false,
  Dda: { W1: 0.5, W2: 0.3, W3: 0.2, TargetSkill: 0.72, Alpha: 0.5, MaxStep: 0.1,
         MaxDeathsPerWindow: 1, MinReaction: 0.15, MaxReaction: 1.2, InitialDifficulty: 0.5, StaticRampPerSecond: 0.004 }
};
