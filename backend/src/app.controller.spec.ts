import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('returns service information', () => {
      expect(appController.getInfo()).toEqual({
        name: 'Freight Quote Platform API',
        version: '1.0.0',
        status: 'ok',
      });
    });

    it('reports health status', () => {
      const health = appController.getHealth();
      expect(health.status).toBe('ok');
      expect(typeof health.timestamp).toBe('string');
    });
  });
});
