class GenerateProfileCardsError extends Error {
  constructor(options?: ErrorOptions) {
    super('Could not generate the profile cards', options);

    this.name = this.constructor.name;
  }
}

export default GenerateProfileCardsError;
