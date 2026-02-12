import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getVersion() {
    return { version: '1.7' };
  }

  getVersion2() {
    return { version: '2.0' };
  }
}
