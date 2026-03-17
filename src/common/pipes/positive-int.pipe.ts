import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class PositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    if (!/^\d+$/.test(value))
      throw new BadRequestException('id must be a positive integer');

    const n = Number(value);
    if (!Number.isSafeInteger(n) || n < 1)
      throw new BadRequestException('id must be a positive integer');

    return n;
  }
}
