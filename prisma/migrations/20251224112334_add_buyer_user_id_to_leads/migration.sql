-- AlterTable
ALTER TABLE "Leads" ADD COLUMN     "buyerUserId" TEXT;

-- CreateIndex
CREATE INDEX "Leads_userId_idx" ON "Leads"("userId");

-- CreateIndex
CREATE INDEX "Leads_buyerUserId_idx" ON "Leads"("buyerUserId");

-- CreateIndex
CREATE INDEX "Leads_listingId_idx" ON "Leads"("listingId");

-- AddForeignKey
ALTER TABLE "Leads" ADD CONSTRAINT "Leads_buyerUserId_fkey" FOREIGN KEY ("buyerUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
