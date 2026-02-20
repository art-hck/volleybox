-- AlterTable
ALTER TABLE "WebPushClient" ADD COLUMN     "hash" TEXT,
ALTER COLUMN "agent" DROP NOT NULL;
