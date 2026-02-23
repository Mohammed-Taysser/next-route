/*
  Warnings:

  - You are about to drop the column `brandUserId` on the `Store` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Store" DROP CONSTRAINT "Store_brandUserId_fkey";

-- AlterTable
ALTER TABLE "Store" DROP COLUMN "brandUserId";

-- CreateTable
CREATE TABLE "_BrandUserToStore" (
    "A" BIGINT NOT NULL,
    "B" BIGINT NOT NULL,

    CONSTRAINT "_BrandUserToStore_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_BrandUserToStore_B_index" ON "_BrandUserToStore"("B");

-- CreateIndex
CREATE INDEX "Store_isActive_idx" ON "Store"("isActive");

-- CreateIndex
CREATE INDEX "Store_hubId_idx" ON "Store"("hubId");

-- CreateIndex
CREATE INDEX "Store_brandId_idx" ON "Store"("brandId");

-- CreateIndex
CREATE INDEX "Store_zoneId_idx" ON "Store"("zoneId");

-- AddForeignKey
ALTER TABLE "_BrandUserToStore" ADD CONSTRAINT "_BrandUserToStore_A_fkey" FOREIGN KEY ("A") REFERENCES "BrandUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BrandUserToStore" ADD CONSTRAINT "_BrandUserToStore_B_fkey" FOREIGN KEY ("B") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
