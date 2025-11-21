export class Response {
  constructor(
    private readonly message: string,
    private readonly timestamp: Date,
    private readonly token: string,
  ) {}
}
