-- CreateEnum
CREATE TYPE "LeadType" AS ENUM ('CALL', 'MESSAGE', 'EMAIL', 'FAST_PASS');

-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL,
    "type" "LeadType" NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "year" TEXT,
    "make" TEXT,
    "model" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FastPassLead" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "license" TEXT NOT NULL,
    "appointmentDateTime" TIMESTAMP(3) NOT NULL,
    "hopeToPurchase" BOOLEAN NOT NULL,
    "cashOrCheck" BOOLEAN NOT NULL,
    "havePreapprovedCheck" BOOLEAN NOT NULL,
    "coSigners" BOOLEAN NOT NULL,
    "cosignerName" TEXT,
    "cosignerEmail" TEXT,
    "cosignerPhone" TEXT,
    "cosignerAddress" TEXT,
    "cosignerLicense" TEXT,
    "addingToInsurance" BOOLEAN NOT NULL,
    "insuranceCardPicture" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FastPassLead_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Lead_createdAt_idx" ON "Lead"("createdAt");

-- CreateIndex
CREATE INDEX "Lead_type_idx" ON "Lead"("type");

-- CreateIndex
CREATE UNIQUE INDEX "FastPassLead_leadId_key" ON "FastPassLead"("leadId");

-- CreateIndex
CREATE INDEX "FastPassLead_appointmentDateTime_idx" ON "FastPassLead"("appointmentDateTime");

-- CreateIndex
CREATE INDEX "FastPassLead_createdAt_idx" ON "FastPassLead"("createdAt");

-- AddForeignKey
ALTER TABLE "FastPassLead" ADD CONSTRAINT "FastPassLead_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;
