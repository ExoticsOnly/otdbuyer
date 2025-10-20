-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,
    "companyId" INTEGER,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiKey" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApiKey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invitation" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT DEFAULT 'USER',
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "accepted" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT,

    CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "address" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "current_period_end" TIMESTAMP(3),
    "customer_id" TEXT,
    "email" TEXT,
    "emailVerified" TIMESTAMP(3),
    "image" TEXT,
    "name" TEXT,
    "password" TEXT,
    "passwordResetToken" TEXT,
    "passwordResetTokenExp" TIMESTAMP(3),
    "phone" TEXT,
    "price_id" TEXT,
    "role" TEXT DEFAULT 'User',
    "status" TEXT,
    "subscription_id" TEXT,
    "companyId" INTEGER,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationToken" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VerificationToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Company" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "brands" JSONB,
    "dealerType" TEXT,
    "email" TEXT,
    "fees" DOUBLE PRECISION,
    "integrationDealer" TEXT,
    "integrationFacebook" TEXT,
    "integrationText" TEXT,
    "integrationWhatsapp" TEXT,
    "license" TEXT,
    "licenseS3" TEXT,
    "name" TEXT,
    "phone" TEXT,
    "street" TEXT,
    "state" TEXT,
    "type" TEXT,
    "zipcode" INTEGER,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarListing" (
    "id" SERIAL NOT NULL,
    "dateAdded" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "daysListed" INTEGER NOT NULL DEFAULT 0,
    "inquiries" INTEGER NOT NULL DEFAULT 0,
    "listingPrice" DOUBLE PRECISION DEFAULT 0,
    "make" TEXT,
    "mileage" INTEGER,
    "model" TEXT,
    "otdPrice" DOUBLE PRECISION DEFAULT 0,
    "status" TEXT DEFAULT 'draft',
    "stock" INTEGER,
    "thumbnailS3" TEXT,
    "vin" TEXT,
    "year" INTEGER,
    "engine" TEXT,
    "licensePlate" TEXT,
    "style" TEXT,
    "trim" TEXT,
    "zipcode" INTEGER,
    "companyId" INTEGER NOT NULL,

    CONSTRAINT "CarListing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarDetails" (
    "id" SERIAL NOT NULL,
    "exteriorColor" TEXT,
    "interiorColor" TEXT,
    "package" TEXT[],
    "title" TEXT,
    "ownershipOutright" BOOLEAN,
    "ownershipFinancing" JSONB,
    "priorAccident" BOOLEAN,
    "priorStolen" BOOLEAN,
    "priorRepaint" BOOLEAN,
    "minorPanelDamage" BOOLEAN,
    "minorPanelDamageDetails" JSONB,
    "significantPanelDamage" BOOLEAN,
    "significantPanelDamageDetails" JSONB,
    "brokenWindshield" BOOLEAN,
    "accessoryDamage" BOOLEAN,
    "accesoryDamageDetails" JSONB,
    "hailDamage" BOOLEAN,
    "undercarriageDamage" BOOLEAN,
    "floodDamage" BOOLEAN,
    "fireDamage" BOOLEAN,
    "seatMaterial" TEXT,
    "smoking" BOOLEAN,
    "seatDamage" BOOLEAN,
    "inoperableItems" BOOLEAN,
    "mechanicalIssues" BOOLEAN,
    "fluidLeaks" BOOLEAN,
    "aftermarketParts" BOOLEAN,
    "keyCount" INTEGER,
    "openRecall" TEXT,
    "lastTireReplacement" TEXT,
    "tireIssues" BOOLEAN,
    "wheelIssues" BOOLEAN,
    "s3Buckets" TEXT[],
    "carListingId" INTEGER NOT NULL,

    CONSTRAINT "CarDetails_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarLibrary" (
    "id" SERIAL NOT NULL,
    "make" TEXT,
    "model" TEXT,
    "year" INTEGER,
    "trim" TEXT,
    "trim_description" TEXT,
    "base_msrp" DOUBLE PRECISION,
    "image_url" TEXT,
    "body_type" TEXT,
    "length_in" DOUBLE PRECISION,
    "width_in" DOUBLE PRECISION,
    "height_in" DOUBLE PRECISION,
    "wheelbase_in" DOUBLE PRECISION,
    "curb_weight_lbs" INTEGER,
    "cylinders" INTEGER,
    "engine_size_l" DOUBLE PRECISION,
    "horsepower" INTEGER,
    "horsepower_rpm" INTEGER,
    "torque" INTEGER,
    "torque_rpm" INTEGER,
    "drive_type" TEXT,
    "transmission" TEXT,
    "engine_type" TEXT,
    "fuel_type" TEXT,
    "fuel_tank_capacity_gal" DOUBLE PRECISION,
    "epa_combined_mpg" DOUBLE PRECISION,
    "epa_city_mpg" DOUBLE PRECISION,
    "epa_highway_mpg" DOUBLE PRECISION,
    "range_city_mi" DOUBLE PRECISION,
    "range_highway_mi" DOUBLE PRECISION,
    "domestic_imported" TEXT,
    "country_of_origin" TEXT,
    "car_classification" TEXT,
    "platform_code" TEXT,

    CONSTRAINT "CarLibrary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Leads" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "priority" TEXT,
    "year" INTEGER NOT NULL,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "note" TEXT,
    "status" TEXT,
    "followupMethod" TEXT,
    "followupDate" TIMESTAMP(3),
    "companyId" INTEGER NOT NULL,
    "userId" TEXT,

    CONSTRAINT "Leads_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");

-- CreateIndex
CREATE UNIQUE INDEX "ApiKey_name_key" ON "ApiKey"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_email_key" ON "Invitation"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_token_key" ON "Invitation"("token");

-- CreateIndex
CREATE UNIQUE INDEX "User_customer_id_key" ON "User"("customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_passwordResetToken_key" ON "User"("passwordResetToken");

-- CreateIndex
CREATE UNIQUE INDEX "User_subscription_id_key" ON "User"("subscription_id");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_token_key" ON "VerificationToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "VerificationToken"("identifier", "token");

-- CreateIndex
CREATE UNIQUE INDEX "CarDetails_carListingId_key" ON "CarDetails"("carListingId");

-- AddForeignKey
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiKey" ADD CONSTRAINT "ApiKey_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CarListing" ADD CONSTRAINT "CarListing_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CarDetails" ADD CONSTRAINT "CarDetails_carListingId_fkey" FOREIGN KEY ("carListingId") REFERENCES "CarListing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Leads" ADD CONSTRAINT "Leads_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Leads" ADD CONSTRAINT "Leads_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
