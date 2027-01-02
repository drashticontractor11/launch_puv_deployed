import { Controller, Get, HttpCode, Res } from '@nestjs/common';
import type { Response } from 'express';

@Controller('health')
export class HealthController {
  @Get()
  @HttpCode(204)
  check(@Res() res: Response) {
    return res.status(204).send();
  }
}
