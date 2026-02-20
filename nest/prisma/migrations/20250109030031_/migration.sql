-- AlterTable
ALTER TABLE "UserSubscription" ADD COLUMN     "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "pristineNotified" BOOLEAN;
