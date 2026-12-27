import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';

export class PayTransactionDto {
    @IsString() @IsNotEmpty()
    cardToken: string;

    @IsInt() @Min(1) @Max(36)
    installments: number;

    @IsString() @IsNotEmpty()
    acceptanceToken: string;

    @IsString() @IsNotEmpty()
    personalDataToken: string;
}