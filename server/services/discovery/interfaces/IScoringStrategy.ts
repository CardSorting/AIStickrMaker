import { ScoringParams } from "../types";

export interface IScoringStrategy {
  calculateScore(params: ScoringParams): Promise<number>;
  getName(): string;
}

export abstract class BaseScoreStrategy implements IScoringStrategy {
  protected abstract calculateWeight(): number;
  abstract getName(): string;

  protected calculateRotation(hour: number): number {
    // Creates a sine wave that completes one cycle per day
    // Output range: 0.5 to 1.5
    return 1 + (Math.sin(hour * Math.PI / 12) / 2);
  }

  protected calculateDecay(earliestFollow: Date | undefined): number {
    if (!earliestFollow) {
      return 1.0;
    }

    // Calculate decay based on months since first follow
    const MONTH_IN_SECONDS = 2592000;
    const monthsSinceFirstFollow = 
      (Date.now() - earliestFollow.getTime()) / (MONTH_IN_SECONDS * 1000);
    
    return 1 / (1 + monthsSinceFirstFollow);
  }

  async calculateScore(params: ScoringParams): Promise<number> {
    const weight = this.calculateWeight();
    const rotationFactor = this.calculateRotation(params.currentHour);
    const decayFactor = this.calculateDecay(params.earliestFollow);
    const accountAgeBoost = (1 / params.accountAge) * (1 - weight);

    return (
      (params.followerCount * weight * decayFactor * rotationFactor) + 
      accountAgeBoost
    );
  }
}
