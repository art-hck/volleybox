/*
  Warnings:

  - Added the required column `address` to the `EventPlace` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "EventPlace" ADD COLUMN     "address" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "EventPlaceExtra" (
    "id" UUID NOT NULL,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "placeId" UUID NOT NULL,

    CONSTRAINT "EventPlaceExtra_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "EventPlaceExtra" ADD CONSTRAINT "EventPlaceExtra_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "EventPlace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
