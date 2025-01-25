import { BaseScoreStrategy } from "../interfaces/IScoringStrategy";

export class RotatingFollowerScoreStrategy extends BaseScoreStrategy {
  private static readonly FOLLOWER_WEIGHT = 0.7;

  protected calculateWeight(): number {
    return RotatingFollowerScoreStrategy.FOLLOWER_WEIGHT;
  }

  getName(): string {
    return "rotating-follower";
  }
}

export class TrendingScoreStrategy extends BaseScoreStrategy {
  private static readonly TRENDING_WEIGHT = 0.8;

  protected calculateWeight(): number {
    return TrendingScoreStrategy.TRENDING_WEIGHT;
  }

  getName(): string {
    return "trending";
  }

  // Override base implementation to put more emphasis on recent activity
  protected calculateDecay(earliestFollow: Date | undefined): number {
    if (!earliestFollow) {
      return 1.0;
    }

    // Calculate decay based on weeks instead of months for trending
    const WEEK_IN_SECONDS = 604800;
    const weeksSinceFirstFollow = 
      (Date.now() - earliestFollow.getTime()) / (WEEK_IN_SECONDS * 1000);
    
    return 1 / (1 + weeksSinceFirstFollow);
  }
}
