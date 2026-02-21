-- CreateTable
CREATE TABLE "PricingTemplate" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "hubId" BIGINT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PricingTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PricingTemplateZone" (
    "id" BIGSERIAL NOT NULL,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "pricingTemplateId" BIGINT NOT NULL,
    "zoneId" BIGINT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PricingTemplateZone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PricingList" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "storeId" BIGINT NOT NULL,
    "pricingTemplateId" BIGINT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PricingList_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PricingListZone" (
    "id" BIGSERIAL NOT NULL,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "pricingListId" BIGINT NOT NULL,
    "zoneId" BIGINT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PricingListZone_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PricingTemplateZone_pricingTemplateId_zoneId_key" ON "PricingTemplateZone"("pricingTemplateId", "zoneId");

-- CreateIndex
CREATE UNIQUE INDEX "PricingListZone_pricingListId_zoneId_key" ON "PricingListZone"("pricingListId", "zoneId");

-- AddForeignKey
ALTER TABLE "PricingTemplate" ADD CONSTRAINT "PricingTemplate_hubId_fkey" FOREIGN KEY ("hubId") REFERENCES "Hub"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "PricingTemplateZone" ADD CONSTRAINT "PricingTemplateZone_pricingTemplateId_fkey" FOREIGN KEY ("pricingTemplateId") REFERENCES "PricingTemplate"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "PricingTemplateZone" ADD CONSTRAINT "PricingTemplateZone_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "Zone"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "PricingList" ADD CONSTRAINT "PricingList_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "PricingList" ADD CONSTRAINT "PricingList_pricingTemplateId_fkey" FOREIGN KEY ("pricingTemplateId") REFERENCES "PricingTemplate"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "PricingListZone" ADD CONSTRAINT "PricingListZone_pricingListId_fkey" FOREIGN KEY ("pricingListId") REFERENCES "PricingList"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "PricingListZone" ADD CONSTRAINT "PricingListZone_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "Zone"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
