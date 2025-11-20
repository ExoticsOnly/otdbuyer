/*
  Warnings:

  - A unique constraint covering the columns `[stripeSessionId]` on the table `CarListing` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "CarListing" ADD COLUMN     "contactEmail" TEXT,
ADD COLUMN     "contactName" TEXT,
ADD COLUMN     "contactPhone" TEXT,
ADD COLUMN     "hasAccident" BOOLEAN DEFAULT false,
ADD COLUMN     "numberOfKeys" INTEGER,
ADD COLUMN     "ownershipType" TEXT,
ADD COLUMN     "paymentStatus" TEXT DEFAULT 'pending',
ADD COLUMN     "stripePriceId" TEXT,
ADD COLUMN     "stripeSessionId" TEXT,
ADD COLUMN     "tiresCondition" TEXT,
ADD COLUMN     "titleType" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "CarListing_stripeSessionId_key" ON "CarListing"("stripeSessionId");
