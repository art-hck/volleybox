/*
  Warnings:

  - You are about to drop the column `amount` on the `UserSubscription` table. All the data in the column will be lost.
  - You are about to drop the `_EventTypeToUserSubscription` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `subscriptionId` to the `UserSubscription` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "_EventTypeToUserSubscription" DROP CONSTRAINT "_EventTypeToUserSubscription_A_fkey";

-- DropForeignKey
ALTER TABLE "_EventTypeToUserSubscription" DROP CONSTRAINT "_EventTypeToUserSubscription_B_fkey";

-- AlterTable
ALTER TABLE "UserSubscription" DROP COLUMN "amount",
ADD COLUMN     "subscriptionId" UUID NOT NULL;

-- DropTable
DROP TABLE "_EventTypeToUserSubscription";

-- AddForeignKey
ALTER TABLE "UserSubscription" ADD CONSTRAINT "UserSubscription_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;
