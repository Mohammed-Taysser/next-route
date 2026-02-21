/*
  Warnings:

  - You are about to drop the column `mobile` on the `Customer` table. All the data in the column will be lost.
  - You are about to drop the column `nationality` on the `Rider` table. All the data in the column will be lost.
  - You are about to drop the column `mobile` on the `Store` table. All the data in the column will be lost.
  - You are about to drop the column `mobile` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `username` on the `User` table. All the data in the column will be lost.
  - Added the required column `phone` to the `Customer` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nationalityId` to the `Rider` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phone` to the `Store` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phone` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Customer_mobile_idx";

-- DropIndex
DROP INDEX "User_username_key";

-- AlterTable
ALTER TABLE "Customer" DROP COLUMN "mobile",
ADD COLUMN     "phone" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Rider" DROP COLUMN "nationality",
ADD COLUMN     "nationalityId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Store" DROP COLUMN "mobile",
ADD COLUMN     "phone" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "mobile",
DROP COLUMN "username",
ADD COLUMN     "phone" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Customer_phone_idx" ON "Customer"("phone");
