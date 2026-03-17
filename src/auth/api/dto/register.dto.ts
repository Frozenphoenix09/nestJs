import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'email không hợp lệ' })
  @MaxLength(255, { message: 'email tối đa 255 ký tự' })
  email: string;

  @IsString({ message: 'password phải là chuỗi' })
  @MinLength(8, { message: 'password tối thiểu 8 ký tự' })
  @MaxLength(72, { message: 'password tối đa 72 ký tự' })
  password: string;
}
