-- DropForeignKey
ALTER TABLE "EventPlace" DROP CONSTRAINT "EventPlace_eventPlaceGeoId_fkey";

-- CreateTable
CREATE TABLE "WebPushClient" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "subscription" JSONB NOT NULL,
    "agent" TEXT NOT NULL,

    CONSTRAINT "WebPushClient_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WebPushClient_userId_agent_key" ON "WebPushClient"("userId", "agent");

-- AddForeignKey
ALTER TABLE "EventPlace" ADD CONSTRAINT "EventPlace_eventPlaceGeoId_fkey" FOREIGN KEY ("eventPlaceGeoId") REFERENCES "EventPlaceGeo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebPushClient" ADD CONSTRAINT "WebPushClient_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
