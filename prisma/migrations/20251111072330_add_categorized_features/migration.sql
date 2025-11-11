/*
  Warnings:

  - You are about to drop the column `features` on the `CarListing` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "CarListing" DROP COLUMN "features",
ADD COLUMN     "exteriorFeatures" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "interiorFeatures" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "otherFeatures" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "safetyFeatures" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "technologyFeatures" TEXT[] DEFAULT ARRAY[]::TEXT[];
