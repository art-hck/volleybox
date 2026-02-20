/*
  Warnings:

  - A unique constraint covering the columns `[hash]` on the table `WebPushClient` will be added. If there are existing duplicate values, this will fail.
  - Made the column `hash` on table `WebPushClient` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "WebPushClient" ALTER COLUMN "hash" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "WebPushClient_hash_key" ON "WebPushClient"("hash");
