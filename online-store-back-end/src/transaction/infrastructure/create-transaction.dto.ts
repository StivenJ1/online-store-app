import { Type } from 'class-transformer';
import {
    IsDefined, IsInt, IsOptional, IsString, IsUUID, Length, Max, MaxLength, Min,
    ValidateNested,
} from 'class-validator';

export class DeliveryDto {
    @IsString() @Length(5, 200)
    address: string;

    @IsString() @Length(2, 80)
    city: string;

    @IsString() @Length(2, 80)
    region: string;

    @IsOptional() @IsString() @MaxLength(200)
    notes?: string;
}

export class CreateTransactionDto {
    @IsUUID()
    idempotencyKey: string;

    @IsUUID()
    productId: string;

    @IsUUID()
    customerId: string;

    @IsInt() @Min(1) @Max(10)
    quantity: number;

    @IsDefined() @ValidateNested() @Type(() => DeliveryDto)
    delivery: DeliveryDto;
}