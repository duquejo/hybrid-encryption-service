import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request, { Response } from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  const testPayload = {
    message: 'This is my secret message',
    timestamp: new Date().toISOString(),
    token: 'some-tokenized-thingy',
  };

  const base64Regex =
    /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const parseBuffer = (
    res: Response,
    callback: (err: Error | null, data?: string) => void,
  ) => {
    let data = '';
    res.setEncoding('utf8');
    res.on('data', (chunk) => (data += chunk));
    res.on('end', () => callback(null, data));
  };

  const encryptRequest = () =>
    request(app.getHttpServer())
      .post('/v1/api/encrypt')
      .set('Content-Type', 'application/json')
      .send(testPayload)
      .expect(HttpStatus.CREATED)
      .expect('Content-Type', /json/)
      .buffer(true)
      .parse(parseBuffer);

  it('/v1/api/encrypt (POST)', async () => {
    // Arrange & Act
    const response = await encryptRequest();

    // Assert
    expect(response.body).not.toBeNull();
    expect(typeof response.body).toBe('string');
    expect(response.body).toMatch(base64Regex);
  });

  it('/v1/api/decrypt (POST)', async () => {
    // Arrange
    const encryptResponse = await encryptRequest();
    const encryptedToken = encryptResponse.body as string;

    // Act & Assert
    const response = await request(app.getHttpServer())
      .post('/v1/api/decrypt')
      .set('Content-Type', 'application/json')
      .send({ token: encryptedToken })
      .expect(HttpStatus.OK)
      .expect('Content-Type', /json/);

    expect(response.body).toEqual(testPayload);
  });

  it('/v1/api/decrypt (POST) - invalid token', async () =>
    request(app.getHttpServer())
      .post('/v1/api/decrypt')
      .set('Content-Type', 'application/json')
      .send({ token: 'invalid-token' })
      .expect(HttpStatus.INTERNAL_SERVER_ERROR)
      .expect('Content-Type', /json/)
      .expect({
        message: 'An unexpected error occurred during decryption',
        error: 'Internal Server Error',
        statusCode: 500,
      }));
});
