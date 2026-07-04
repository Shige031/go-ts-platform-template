import { Field, InputType } from '@nestjs/graphql';
import { IsOptional } from 'class-validator';
import { OffsetPaginationInput } from 'src/util/pagination/pagination';
import { ItemStatus } from 'src/generated/prisma/enums';

@InputType()
export class FindItemsInput {
  @Field(() => ItemStatus, { nullable: true })
  @IsOptional()
  status?: ItemStatus | null;

  @Field(() => OffsetPaginationInput)
  offsetPagination!: OffsetPaginationInput;
}
