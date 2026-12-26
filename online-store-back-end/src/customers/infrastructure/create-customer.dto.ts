import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value;

export class CreateCustomerDto {
    @Transform(trim)
    @IsString() @Length(3, 120)
    fullName: string;

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string' ? value.trim().toLowerCase() : value,
    )
    @IsEmail() @MaxLength(160)
    email: string;

    @Transform(trim)
    @Matches(/^\+?\d{7,15}$/)
    phone: string;
}