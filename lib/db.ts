import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

let prismaInstance: PrismaClient;

if (typeof window === "undefined") {
  const adapter = new PrismaBetterSqlite3({
    url: "file:./dev.db"
  });
  
  prismaInstance = globalForPrisma.prisma || new PrismaClient({ adapter, log: ["query"] });
  if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prismaInstance;
} else {
  prismaInstance = {} as unknown as PrismaClient;
}

export const prisma = prismaInstance;
