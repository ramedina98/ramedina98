import { MissingRequestBody } from './errors/index.js';

interface GitHubRequest {
  url: string;
  method?: string;
  headers: Headers;
  query: string;
  variables: Record<string, string>;
}

type FetchCall = Parameters<typeof fetch>;

class GitHubRequestReader {
  read(call: FetchCall): GitHubRequest {
    const input = call[0];
    const init = call[1];

    if (!init || typeof init.body !== 'string') {
      throw new MissingRequestBody();
    }

    const body = JSON.parse(init.body);

    return {
      url: String(input),
      method: init.method,
      headers: new Headers(init.headers),
      query: body.query,
      variables: body.variables
    };
  }
}

export default GitHubRequestReader;
export type { FetchCall, GitHubRequest };
