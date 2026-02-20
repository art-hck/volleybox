/*
  Warnings:

  - You are about to drop the column `link` on the `Notification` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Notification" DROP COLUMN "link",
ADD COLUMN     "routerLink" JSONB NOT NULL,
ADD COLUMN     "webPushLink" TEXT;
