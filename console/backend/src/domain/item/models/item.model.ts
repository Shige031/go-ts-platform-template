import { Field, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { OffsetPageInfo } from 'src/util/pagination/pagination';
import { ItemStatus } from 'src/generated/prisma/enums';

registerEnumType(ItemStatus, {
  name: 'ItemStatus',
  description: 'DRAFT, PUBLISHED, ARCHIVED',
});

@ObjectType()
export class Item {
  @Field(() => String)
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String, { nullable: true })
  description?: string | null;

  @Field(() => ItemStatus)
  status!: ItemStatus;

  @Field(() => Date)
  createdAt!: Date;

  @Field(() => Date)
  updatedAt!: Date;
}

@ObjectType()
export class Items {
  @Field(() => [Item])
  nodes!: Item[];

  @Field(() => Int)
  totalCount!: number;

  @Field(() => OffsetPageInfo)
  pageInfo!: OffsetPageInfo;
}
