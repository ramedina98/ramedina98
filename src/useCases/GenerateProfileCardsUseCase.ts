import DateFormatter from '../lib/formatters/DateFormatter.js';
import Profile from '../core/Profile.js';
import StreakCalculator from '../core/StreakCalculator.js';
import Themes from '../themes/Themes.js';
import type { Card } from '../cards/Card.js';
import type { CardData } from '../cards/CardData.js';
import type { ContributionsProvider } from '../core/services/ContributionsProvider.js';
import type { FileWriter } from '../lib/fileWriter/FileWriter.js';
import type { Theme } from '../themes/Theme.js';
import type { UseCase } from '../core/useCases/UseCases.js';

import { GenerateProfileCardsError } from './errors/index.js';

class GenerateProfileCardsUseCase implements UseCase {
  private provider: ContributionsProvider;
  private writer: FileWriter;
  private whoamiCard: Card;
  private streakCard: Card;
  private outDir: string;

  constructor(
    provider: ContributionsProvider,
    writer: FileWriter,
    whoamiCard: Card,
    streakCard: Card,
    outDir: string
  ) {
    this.provider = provider;
    this.writer = writer;
    this.whoamiCard = whoamiCard;
    this.streakCard = streakCard;
    this.outDir = outDir;
  }

  async execute(profile: Profile, now: Date): Promise<void> {
    try {
      const data = await this.buildData(profile, now);

      await this.writeAll(this.renderAll(data));
    } catch (error) {
      throw new GenerateProfileCardsError({ cause: error });
    }
  }

  private async buildData(profile: Profile, now: Date): Promise<CardData> {
    const result = await this.provider.fetch(profile.getLogin(), now);

    const today = DateFormatter.toISODate(now, profile.getTimeZone());

    const streak = StreakCalculator.calculate(result.days, today);

    return { profile, streak, createdAt: result.createdAt };
  }

  private renderAll(data: CardData): Record<string, string> {
    return {
      [this.buildPath(this.whoamiCard, Themes.DARK)]: this.whoamiCard.render(data, Themes.DARK),
      [this.buildPath(this.whoamiCard, Themes.LIGHT)]: this.whoamiCard.render(data, Themes.LIGHT),
      [this.buildPath(this.streakCard, Themes.DARK)]: this.streakCard.render(data, Themes.DARK),
      [this.buildPath(this.streakCard, Themes.LIGHT)]: this.streakCard.render(data, Themes.LIGHT)
    };
  }

  private buildPath(card: Card, theme: Theme): string {
    return `${this.outDir}/${card.getName()}-${theme.name}.svg`;
  }

  private async writeAll(files: Record<string, string>): Promise<void> {
    for (const [path, content] of Object.entries(files)) {
      await this.writer.write(path, content);
    }
  }
}

export default GenerateProfileCardsUseCase;
