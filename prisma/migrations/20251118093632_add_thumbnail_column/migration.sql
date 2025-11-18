-- AlterTable
ALTER TABLE "CarListing" ADD COLUMN     "thumbnail" TEXT;

-- Populate thumbnail with first image from images array for existing rows
UPDATE "CarListing" 
SET "thumbnail" = "images"[1] 
WHERE array_length("images", 1) > 0;

