import { IsString, MinLength } from 'class-validator';

export class RefreshDto {
  @IsString({ message: 'refreshToken phải là chuỗi' })
  @MinLength(20, { message: 'refreshToken không hợp lệ' })
  refreshToken: string;
}
