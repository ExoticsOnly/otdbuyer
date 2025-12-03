-- DropIndex
DROP INDEX "FastPassLead_appointmentDateTime_idx";

-- DropIndex
DROP INDEX "FastPassLead_createdAt_idx";

-- AlterTable
ALTER TABLE "CarListing" ADD COLUMN     "registrationFees" DOUBLE PRECISION,
ADD COLUMN     "taxes" DOUBLE PRECISION;
