import { IScoringStrategy } from "../interfaces/IScoringStrategy";
import { RotatingFollowerScoreStrategy, TrendingScoreStrategy } from "./RotatingFollowerScoreStrategy";

export type StrategyType = 'rotating-follower' | 'trending';

export class ScoringStrategyFactory {
  private static readonly strategies = new Map<StrategyType, IScoringStrategy>([
    ['rotating-follower', new RotatingFollowerScoreStrategy()],
    ['trending', new TrendingScoreStrategy()]
  ]);

  static createStrategy(type: StrategyType): IScoringStrategy {
    const strategy = this.strategies.get(type);
    if (!strategy) {
      throw new Error(`Unknown strategy type: ${type}`);
    }
    return strategy;
  }

  static getAvailableStrategies(): StrategyType[] {
    return Array.from(this.strategies.keys());
  }

  static getDefaultStrategy(): IScoringStrategy {
    return this.createStrategy('rotating-follower');
  }
}
