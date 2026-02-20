-- CreateEnum
CREATE TYPE "NotificationPriority" AS ENUM ('low', 'high');

-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "priority" "NotificationPriority" NOT NULL DEFAULT 'low';
