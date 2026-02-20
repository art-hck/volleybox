/*
  Warnings:

  - A unique constraint covering the columns `[eventPlaceGeoId]` on the table `EventPlace` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "EventPlace" ADD COLUMN     "eventPlaceGeoId" UUID;

-- CreateTable
CREATE TABLE "EventPlaceGeo" (
    "id" UUID NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "long" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "EventPlaceGeo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EventPlace_eventPlaceGeoId_key" ON "EventPlace"("eventPlaceGeoId");

-- AddForeignKey
ALTER TABLE "EventPlace" ADD CONSTRAINT "EventPlace_eventPlaceGeoId_fkey" FOREIGN KEY ("eventPlaceGeoId") REFERENCES "EventPlaceGeo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
