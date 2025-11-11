/*
  Warnings:

  - You are about to drop the column `thumbnailS3` on the `CarListing` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "CarListing" DROP COLUMN "thumbnailS3",
ADD COLUMN     "images" TEXT[] DEFAULT ARRAY[]::TEXT[];
