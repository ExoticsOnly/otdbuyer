-- AlterTable
ALTER TABLE "CarListing" ADD COLUMN     "bodyType" TEXT,
ADD COLUMN     "cylinders" TEXT,
ADD COLUMN     "distanceMeter" DOUBLE PRECISION,
ADD COLUMN     "driveType" TEXT,
ADD COLUMN     "exteriorColor" TEXT,
ADD COLUMN     "features" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "fuelType" TEXT,
ADD COLUMN     "interiorColor" TEXT,
ADD COLUMN     "seats" INTEGER,
ADD COLUMN     "sellerType" TEXT DEFAULT 'dealer',
ADD COLUMN     "transmission" TEXT,
ALTER COLUMN "status" SET DEFAULT 'published',
ALTER COLUMN "zipcode" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'USER';
