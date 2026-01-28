/*
  Warnings:

  - You are about to drop the column `daysListed` on the `CarListing` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "CarListing" DROP COLUMN "daysListed";

-- AlterTable
ALTER TABLE "PriceChange" ADD COLUMN     "reason" TEXT;
