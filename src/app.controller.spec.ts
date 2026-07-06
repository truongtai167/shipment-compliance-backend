import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return HTML dashboard containing title', () => {
      const html = appController.getDashboard();
      expect(html).toContain('Logistics Automation');
      expect(html).toContain('<!DOCTYPE html>');
    });
  });
});
