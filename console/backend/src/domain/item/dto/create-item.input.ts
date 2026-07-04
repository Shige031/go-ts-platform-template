import { Field, InputType } from '@nestjs/graphql';
import { IsOptional } from 'class-validator';
import { CIsNotEmpty, CMaxLength } from 'src/util/validation/validation';
import { ItemStatus } from 'src/generated/prisma/enums';

@InputType()
export class CreateItemInput {
  @Field(() => String)
  @CIsNotEmpty({ propertyName: 'name' })
  @CMaxLength(255, { propertyName: 'name' })
  name!: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  description?: string | null;

  @Field(() => ItemStatus, { nullable: true })
  @IsOptional()
  status?: ItemStatus | null;
}
