/*
  Warnings:

  - You are about to drop the column `routerLink` on the `Notification` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Notification" DROP COLUMN "routerLink",
ADD COLUMN     "image" TEXT,
ADD COLUMN     "link" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "smallImage" TEXT;
