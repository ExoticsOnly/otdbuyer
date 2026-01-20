-- CreateTable
CREATE TABLE "ZipCodeTax" (
    "id" SERIAL NOT NULL,
    "zipCode" TEXT NOT NULL,
    "city" TEXT,
    "county" TEXT,
    "state" TEXT NOT NULL,
    "cityTaxRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "countyTaxRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "stateTaxRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "combinedTaxRate" DOUBLE PRECISION NOT NULL,
    "registrationFee" DOUBLE PRECISION NOT NULL DEFAULT 400,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ZipCodeTax_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ZipCodeTax_zipCode_key" ON "ZipCodeTax"("zipCode");

-- CreateIndex
CREATE INDEX "ZipCodeTax_zipCode_idx" ON "ZipCodeTax"("zipCode");

-- CreateIndex
CREATE INDEX "ZipCodeTax_state_idx" ON "ZipCodeTax"("state");
