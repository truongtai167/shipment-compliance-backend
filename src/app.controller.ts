import { Controller, Get, Header } from '@nestjs/common';
import { getHtmlView } from './app.view';

@Controller()
export class AppController {
  @Get()
  @Header('Content-Type', 'text/html')
  getDashboard(): string {
    return getHtmlView();
  }
}
