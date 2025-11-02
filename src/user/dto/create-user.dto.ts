import { IsString, IsEmail, IsNotEmpty } from 'class-validator';
// import type { UUID } from 'crypto';
export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;
}
