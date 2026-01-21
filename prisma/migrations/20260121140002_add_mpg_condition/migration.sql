-- CreateEnum
CREATE TYPE "ListingCondition" AS ENUM ('New', 'Used');

-- AlterTable
ALTER TABLE "CarListing" ADD COLUMN     "condition" "ListingCondition",
ADD COLUMN     "mpg" DOUBLE PRECISION;
