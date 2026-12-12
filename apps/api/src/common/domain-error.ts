/** Violação de regra de negócio. A mensagem é exibida ao usuário. */
export class DomainError extends Error {
  constructor(
    message: string,
    readonly status = 422,
  ) {
    super(message);
    this.name = 'DomainError';
  }
}
