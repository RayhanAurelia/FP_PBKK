import { IsString, IsNotEmpty, Length } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  @Length(5, 10)
  postalCode: string;

  @IsString()
  @IsNotEmpty()
  country: string = 'Indonesia';
}
