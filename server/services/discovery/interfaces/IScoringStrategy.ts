import { ScoringParams, ScoringConfig } from "../types";

export interface IScoringStrategy {
  calculateScore(params: ScoringParams): Promise<number>;
  getName(): string;
  getConfig(): ScoringConfig;
}

export abstract class BaseScoreStrategy implements IScoringStrategy {
  protected abstract calculateWeight(): number;
  abstract getName(): string;
  abstract getConfig(): ScoringConfig;

  protected calculateTimeFactors(timeFactors: ScoringParams['timeFactors']): number {
    const dailyRotation = 1 + (Math.sin(timeFactors.hourOfDay * Math.PI / 12) / 2);
    const weekendBoost = timeFactors.dayOfWeek >= 5 ? 1.2 : 1.0;
    const monthlyTrend = 1 + (timeFactors.weekOfMonth - 1) * 0.05;

    return (
      dailyRotation * 0.5 +
      weekendBoost * 0.3 +
      monthlyTrend * 0.2
    );
  }

  protected calculateFollowerScore(metrics: ScoringParams['followerMetrics']): number {
    const baseWeight = this.calculateWeight();
    return (
      (metrics.totalCount * baseWeight * 0.4) +
      (metrics.recentGrowth * baseWeight * 0.3) +
      (metrics.retentionRate * baseWeight * 0.2) +
      (metrics.engagementScore * baseWeight * 0.1)
    );
  }

  protected calculateAgeBoost(factors: ScoringParams['ageFactors']): number {
    const baseAgeBoost = 1 / factors.accountAge;
    return (
      baseAgeBoost * 0.5 +
      (factors.activityLevel / 7) * 0.3 + // Normalize weekly activity
      factors.consistencyScore * 0.2
    );
  }

  protected calculateTrendingScore(metrics: ScoringParams['trendingMetrics']): number {
    return (
      metrics.velocityScore * 0.4 +
      metrics.accelerationScore * 0.4 +
      (metrics.momentumPeriod / 30) * 0.2 // Normalize to monthly period
    );
  }

  async calculateScore(params: ScoringParams): Promise<number> {
    const timeMultiplier = this.calculateTimeFactors(params.timeFactors);
    const followerScore = this.calculateFollowerScore(params.followerMetrics);
    const ageBoost = this.calculateAgeBoost(params.ageFactors);
    const trendingScore = this.calculateTrendingScore(params.trendingMetrics);

    const config = this.getConfig();
    return (
      followerScore * timeMultiplier * config.weights.follower +
      ageBoost * config.weights.age +
      trendingScore * config.weights.trending
    );
  }
}
