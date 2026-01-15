-- CreateTable
CREATE TABLE "LikedListing" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "listingId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LikedListing_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LikedListing_userId_idx" ON "LikedListing"("userId");

-- CreateIndex
CREATE INDEX "LikedListing_listingId_idx" ON "LikedListing"("listingId");

-- CreateIndex
CREATE UNIQUE INDEX "LikedListing_userId_listingId_key" ON "LikedListing"("userId", "listingId");

-- AddForeignKey
ALTER TABLE "LikedListing" ADD CONSTRAINT "LikedListing_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LikedListing" ADD CONSTRAINT "LikedListing_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "CarListing"("id") ON DELETE CASCADE ON UPDATE CASCADE;
