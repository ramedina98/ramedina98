interface UseCase {
  execute(...args: unknown[]): unknown;
}

export type { UseCase };
