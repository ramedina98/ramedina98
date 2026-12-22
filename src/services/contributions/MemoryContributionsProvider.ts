import type {
  ContributionsProvider,
  ContributionsResult
} from '../../core/services/ContributionsProvider.js';

class MemoryContributionsProvider implements ContributionsProvider {
  private result: ContributionsResult;
  private failure: Error | null;

  constructor(result: ContributionsResult) {
    this.result = result;
    this.failure = null;
  }

  failWith(error: Error): void {
    this.failure = error;
  }

  async fetch(): Promise<ContributionsResult> {
    if (this.failure) {
      throw this.failure;
    }

    return this.result;
  }
}

export default MemoryContributionsProvider;
