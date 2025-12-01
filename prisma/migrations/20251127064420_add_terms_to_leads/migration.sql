/*
  Warnings:

  - The primary key for the `FastPassLead` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `FastPassLead` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the `Lead` table. If the table is not empty, all the data it contains will be lost.
  - Changed the type of `leadId` on the `FastPassLead` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `type` on the `Leads` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "FastPassLead" DROP CONSTRAINT "FastPassLead_leadId_fkey";

-- AlterTable
ALTER TABLE "FastPassLead" DROP CONSTRAINT "FastPassLead_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
DROP COLUMN "leadId",
ADD COLUMN     "leadId" INTEGER NOT NULL,
ADD CONSTRAINT "FastPassLead_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Leads" DROP COLUMN "type",
ADD COLUMN     "type" "LeadType" NOT NULL,
ALTER COLUMN "year" DROP NOT NULL,
ALTER COLUMN "make" DROP NOT NULL,
ALTER COLUMN "model" DROP NOT NULL;

-- DropTable
DROP TABLE "Lead";

-- CreateIndex
CREATE UNIQUE INDEX "FastPassLead_leadId_key" ON "FastPassLead"("leadId");

-- AddForeignKey
ALTER TABLE "FastPassLead" ADD CONSTRAINT "FastPassLead_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Leads"("id") ON DELETE CASCADE ON UPDATE CASCADE;
