-- AlterTable
ALTER TABLE "CarListing" ADD COLUMN     "baseExtColor" TEXT,
ADD COLUMN     "baseIntColor" TEXT,
ADD COLUMN     "cityMpg" DOUBLE PRECISION,
ADD COLUMN     "dataSource" TEXT,
ADD COLUMN     "dom" INTEGER,
ADD COLUMN     "domActive" INTEGER,
ADD COLUMN     "doors" INTEGER,
ADD COLUMN     "dosActive" INTEGER,
ADD COLUMN     "engineBlock" TEXT,
ADD COLUMN     "engineSize" DOUBLE PRECISION,
ADD COLUMN     "financingOptions" JSONB,
ADD COLUMN     "firstSeenAt" TIMESTAMP(3),
ADD COLUMN     "highwayMpg" DOUBLE PRECISION,
ADD COLUMN     "inTransit" BOOLEAN DEFAULT false,
ADD COLUMN     "lastSeenAt" TIMESTAMP(3),
ADD COLUMN     "marketCheckId" TEXT,
ADD COLUMN     "msrp" DOUBLE PRECISION,
ADD COLUMN     "overallHeight" DOUBLE PRECISION,
ADD COLUMN     "overallWidth" DOUBLE PRECISION,
ADD COLUMN     "powertrainType" TEXT,
ADD COLUMN     "priceChangePercent" DOUBLE PRECISION,
ADD COLUMN     "refMiles" INTEGER,
ADD COLUMN     "refPrice" DOUBLE PRECISION,
ADD COLUMN     "stockNo" TEXT,
ADD COLUMN     "vdpUrl" TEXT,
ADD COLUMN     "vehicleType" TEXT,
ADD COLUMN     "version" TEXT;

-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "dealerWebsiteUrl" TEXT,
ADD COLUMN     "inventoryLastSyncedAt" TIMESTAMP(3),
ADD COLUMN     "marketCheckDealerId" TEXT;

-- CreateIndex
CREATE INDEX "CarListing_marketCheckId_idx" ON "CarListing"("marketCheckId");

-- CreateIndex
CREATE INDEX "CarListing_stockNo_idx" ON "CarListing"("stockNo");

-- CreateIndex
CREATE INDEX "CarListing_companyId_idx" ON "CarListing"("companyId");
