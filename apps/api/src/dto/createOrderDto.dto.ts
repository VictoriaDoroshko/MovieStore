import { Type } from "class-transformer";
import {
  IsEmail,
  IsNotEmpty,
  IsObject,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
} from "class-validator";
import { CART_ID_PATTERN } from "../lib/parse";

export class CustomerDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  firstName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  lastName!: string;

  @Matches(/^\+\d{7,15}$/, {
    message:
      "The phone number must start with + and contain between 7 and 15 digits.",
  })
  phoneNumber!: string;

  @IsEmail()
  email!: string;
}

/** Has no items or prices on purpose: the server takes them from the cart. */
export default class CreateOrderDto {
  @Matches(CART_ID_PATTERN)
  cartId!: string;

  // ValidateNested alone accepts a missing customer and an empty array.
  @IsObject()
  @ValidateNested()
  @Type(() => CustomerDto)
  customer!: CustomerDto;
}
