import { BaseScoreStrategy } from "../interfaces/IScoringStrategy";
import { ScoringConfig } from "../types";

export class RotatingFollowerScoreStrategy extends BaseScoreStrategy {
  private static readonly FOLLOWER_WEIGHT = 0.7;
  private static readonly CONFIG: ScoringConfig = {
    weights: {
      follower: 0.7,
      age: 0.2,
      trending: 0.1
    },
    timeFactors: {
      dailyRotation: true,
      weekendBoost: true,
      monthlyTrend: false
    },
    decayRates: {
      follower: 0.1, // 10% decay per month
      trending: 0.3  // 30% decay per month
    }
  };

  protected calculateWeight(): number {
    return RotatingFollowerScoreStrategy.FOLLOWER_WEIGHT;
  }

  getName(): string {
    return "rotating-follower";
  }

  getConfig(): ScoringConfig {
    return RotatingFollowerScoreStrategy.CONFIG;
  }
}

export class TrendingScoreStrategy extends BaseScoreStrategy {
  private static readonly TRENDING_WEIGHT = 0.8;
  private static readonly CONFIG: ScoringConfig = {
    weights: {
      follower: 0.5,
      age: 0.1,
      trending: 0.4
    },
    timeFactors: {
      dailyRotation: true,
      weekendBoost: true,
      monthlyTrend: true
    },
    decayRates: {
      follower: 0.2,  // 20% decay per month
      trending: 0.5   // 50% decay per month
    }
  };

  protected calculateWeight(): number {
    return TrendingScoreStrategy.TRENDING_WEIGHT;
  }

  getName(): string {
    return "trending";
  }

  getConfig(): ScoringConfig {
    return TrendingScoreStrategy.CONFIG;
  }

  // Override to emphasize recent activity more heavily
  protected calculateTimeFactors(timeFactors: Parameters<BaseScoreStrategy['calculateTimeFactors']>[0]): number {
    const baseFactors = super.calculateTimeFactors(timeFactors);
    // Add extra weight to recent activity
    const recencyBoost = 1 + (1 / (timeFactors.weekOfMonth + 1));
    return baseFactors * recencyBoost;
  }

  // Override to emphasize growth acceleration
  protected calculateFollowerScore(metrics: Parameters<BaseScoreStrategy['calculateFollowerScore']>[0]): number {
    const baseScore = super.calculateFollowerScore(metrics);
    // Add extra weight to rapid growth
    const growthMultiplier = 1 + (metrics.recentGrowth / metrics.totalCount);
    return baseScore * growthMultiplier;
  }
}
