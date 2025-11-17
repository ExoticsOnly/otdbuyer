/*
  Warnings:

  - A unique constraint covering the columns `[subscriptionId]` on the table `CarListing` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "CarListing" ADD COLUMN     "subscriptionEndsAt" TIMESTAMP(3),
ADD COLUMN     "subscriptionId" TEXT,
ADD COLUMN     "subscriptionStatus" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "CarListing_subscriptionId_key" ON "CarListing"("subscriptionId");
