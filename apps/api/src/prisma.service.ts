import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from './generated/client.ts';

export type Tx = Prisma.TransactionClient;
export const connect = () => new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly db = connect();
  onModuleDestroy() { return this.db.$disconnect(); }
}
