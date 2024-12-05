-- CreateEnum
CREATE TYPE "Role" AS ENUM ('coach', 'user', 'manager', 'admin');

-- CreateEnum
CREATE TYPE "GameRole" AS ENUM ('setter', 'hitter', 'blocker', 'libero', 'diagonal');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('male', 'female');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "phone" TEXT NOT NULL,
    "avatar" TEXT,
    "birthDate" TIMESTAMP(3),
    "description" TEXT,
    "experience" INTEGER,
    "gameRoles" "GameRole"[],
    "gender" "Gender",
    "height" INTEGER,
    "incognito" BOOLEAN,
    "name" TEXT,
    "nickname" TEXT,
    "roles" "Role"[] DEFAULT ARRAY['user']::"Role"[],
    "skillId" UUID,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Team" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" UUID NOT NULL,
    "alias" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortname" TEXT NOT NULL,
    "weight" INTEGER NOT NULL,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventType" (
    "id" UUID NOT NULL,
    "alias" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "weight" INTEGER NOT NULL,

    CONSTRAINT "EventType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventPlace" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "image" TEXT NOT NULL,

    CONSTRAINT "EventPlace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventRate" (
    "id" UUID NOT NULL,
    "value" INTEGER NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "EventRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventTemplate" (
    "id" UUID NOT NULL,
    "limit" INTEGER NOT NULL,
    "duration" INTEGER NOT NULL,
    "gender" "Gender",
    "isPopular" BOOLEAN,
    "typeId" UUID NOT NULL,
    "skillId" UUID NOT NULL,
    "placeId" UUID NOT NULL,
    "teamId" UUID,
    "coachId" UUID,
    "rateId" UUID,

    CONSTRAINT "EventTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventInstanceWarning" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "eventInstanceId" UUID,

    CONSTRAINT "EventInstanceWarning_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventInstance" (
    "id" UUID NOT NULL,
    "index" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "canceled" BOOLEAN,
    "templateId" UUID NOT NULL,
    "substitutionId" UUID,

    CONSTRAINT "EventInstance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subscription" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "expiredDays" INTEGER NOT NULL,
    "userLimit" INTEGER NOT NULL,
    "price" INTEGER NOT NULL,
    "icon" TEXT NOT NULL,
    "popular" BOOLEAN,
    "oldPrice" INTEGER,
    "firstPrice" INTEGER,
    "primary" BOOLEAN,

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserSubscription" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "expired" TIMESTAMP(3) NOT NULL,
    "amount" INTEGER NOT NULL,
    "expiredNotified" BOOLEAN,
    "amountNotified" BOOLEAN,

    CONSTRAINT "UserSubscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "unread" BOOLEAN NOT NULL DEFAULT true,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "routerLink" JSONB NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_TeamToUser" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_TeamToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_EventTypeToSubscription" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_EventTypeToSubscription_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_EventTypeToUserSubscription" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_EventTypeToUserSubscription_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_EventTemplateAllowed" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_EventTemplateAllowed_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_EventTemplateManagers" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_EventTemplateManagers_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_EventInstanceMembers" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_EventInstanceMembers_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_EventInstanceToUserSubscription" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_EventInstanceToUserSubscription_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_alias_key" ON "Skill"("alias");

-- CreateIndex
CREATE UNIQUE INDEX "EventTemplate_rateId_key" ON "EventTemplate"("rateId");

-- CreateIndex
CREATE UNIQUE INDEX "EventInstanceWarning_eventInstanceId_key" ON "EventInstanceWarning"("eventInstanceId");

-- CreateIndex
CREATE INDEX "_TeamToUser_B_index" ON "_TeamToUser"("B");

-- CreateIndex
CREATE INDEX "_EventTypeToSubscription_B_index" ON "_EventTypeToSubscription"("B");

-- CreateIndex
CREATE INDEX "_EventTypeToUserSubscription_B_index" ON "_EventTypeToUserSubscription"("B");

-- CreateIndex
CREATE INDEX "_EventTemplateAllowed_B_index" ON "_EventTemplateAllowed"("B");

-- CreateIndex
CREATE INDEX "_EventTemplateManagers_B_index" ON "_EventTemplateManagers"("B");

-- CreateIndex
CREATE INDEX "_EventInstanceMembers_B_index" ON "_EventInstanceMembers"("B");

-- CreateIndex
CREATE INDEX "_EventInstanceToUserSubscription_B_index" ON "_EventInstanceToUserSubscription"("B");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventTemplate" ADD CONSTRAINT "EventTemplate_typeId_fkey" FOREIGN KEY ("typeId") REFERENCES "EventType"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventTemplate" ADD CONSTRAINT "EventTemplate_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventTemplate" ADD CONSTRAINT "EventTemplate_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "EventPlace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventTemplate" ADD CONSTRAINT "EventTemplate_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventTemplate" ADD CONSTRAINT "EventTemplate_rateId_fkey" FOREIGN KEY ("rateId") REFERENCES "EventRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventTemplate" ADD CONSTRAINT "EventTemplate_coachId_fkey" FOREIGN KEY ("coachId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventInstanceWarning" ADD CONSTRAINT "EventInstanceWarning_eventInstanceId_fkey" FOREIGN KEY ("eventInstanceId") REFERENCES "EventInstance"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventInstance" ADD CONSTRAINT "EventInstance_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "EventTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventInstance" ADD CONSTRAINT "EventInstance_substitutionId_fkey" FOREIGN KEY ("substitutionId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserSubscription" ADD CONSTRAINT "UserSubscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_TeamToUser" ADD CONSTRAINT "_TeamToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_TeamToUser" ADD CONSTRAINT "_TeamToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventTypeToSubscription" ADD CONSTRAINT "_EventTypeToSubscription_A_fkey" FOREIGN KEY ("A") REFERENCES "EventType"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventTypeToSubscription" ADD CONSTRAINT "_EventTypeToSubscription_B_fkey" FOREIGN KEY ("B") REFERENCES "Subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventTypeToUserSubscription" ADD CONSTRAINT "_EventTypeToUserSubscription_A_fkey" FOREIGN KEY ("A") REFERENCES "EventType"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventTypeToUserSubscription" ADD CONSTRAINT "_EventTypeToUserSubscription_B_fkey" FOREIGN KEY ("B") REFERENCES "UserSubscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventTemplateAllowed" ADD CONSTRAINT "_EventTemplateAllowed_A_fkey" FOREIGN KEY ("A") REFERENCES "EventTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventTemplateAllowed" ADD CONSTRAINT "_EventTemplateAllowed_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventTemplateManagers" ADD CONSTRAINT "_EventTemplateManagers_A_fkey" FOREIGN KEY ("A") REFERENCES "EventTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventTemplateManagers" ADD CONSTRAINT "_EventTemplateManagers_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventInstanceMembers" ADD CONSTRAINT "_EventInstanceMembers_A_fkey" FOREIGN KEY ("A") REFERENCES "EventInstance"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventInstanceMembers" ADD CONSTRAINT "_EventInstanceMembers_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventInstanceToUserSubscription" ADD CONSTRAINT "_EventInstanceToUserSubscription_A_fkey" FOREIGN KEY ("A") REFERENCES "EventInstance"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EventInstanceToUserSubscription" ADD CONSTRAINT "_EventInstanceToUserSubscription_B_fkey" FOREIGN KEY ("B") REFERENCES "UserSubscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;
