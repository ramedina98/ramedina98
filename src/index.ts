import EnvConfiguration from './EnvConfiguration.js';
import FSFileWriter from './lib/fileWriter/FSFileWriter.js';
import GenerateProfileCardsUseCase from './useCases/GenerateProfileCardsUseCase.js';
import GitHubContributionsProvider from './services/contributions/GitHubContributionsProvider.js';
import Profile from './core/Profile.js';
import profileConfig from './profile.config.js';
import StreakCard from './cards/StreakCard.js';
import WhoamiCard from './cards/WhoamiCard.js';

const OUT_DIR = 'assets';

class Main {
  async run(): Promise<void> {
    const config = new EnvConfiguration();
    const profile = new Profile(profileConfig);

    config.load();
    profile.validate();

    const contributionsProvider = new GitHubContributionsProvider(
      config.getGitHubGraphQLURL(),
      config.getGitHubToken()
    );

    const useCase = new GenerateProfileCardsUseCase(
      contributionsProvider,
      new FSFileWriter(),
      new WhoamiCard(),
      new StreakCard(),
      OUT_DIR
    );

    await useCase.execute(profile, new Date());
  }
}

new Main().run().catch((error: unknown) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exitCode = 1;
});
