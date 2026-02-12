import { Injectable } from '@nestjs/common';
import { ControlValues } from './interfaces/controlvalues.interface';

@Injectable()
export class ControlValuesService {
  private controlValues: ControlValues[] = [];
  private millWithControlValues = new Map();

  saveControlValues(millId: number, controlValueDtos: ControlValues[]) {
    Array.prototype.push.apply(this.controlValues, controlValueDtos);
    this.millWithControlValues.set(millId, this.controlValues);
  }
}
