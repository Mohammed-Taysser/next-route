/*
  Warnings:

  - You are about to drop the column `customerId` on the `RiderRequest` table. All the data in the column will be lost.
  - You are about to drop the column `referenceNumber` on the `RiderRequest` table. All the data in the column will be lost.
  - You are about to drop the column `totalAmount` on the `RiderRequest` table. All the data in the column will be lost.
  - You are about to drop the column `zoneId` on the `RiderRequest` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "RiderRequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'EXPIRED');

-- DropForeignKey
ALTER TABLE "RiderRequest" DROP CONSTRAINT "RiderRequest_customerId_fkey";

-- DropForeignKey
ALTER TABLE "RiderRequest" DROP CONSTRAINT "RiderRequest_zoneId_fkey";

-- DropIndex
DROP INDEX "RiderRequest_referenceNumber_idx";

-- AlterTable
ALTER TABLE "RiderRequest" DROP COLUMN "customerId",
DROP COLUMN "referenceNumber",
DROP COLUMN "totalAmount",
DROP COLUMN "zoneId",
ADD COLUMN     "status" "RiderRequestStatus" NOT NULL DEFAULT 'PENDING',
ALTER COLUMN "acceptedAt" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "RiderRequest_acceptedAt_idx" ON "RiderRequest"("acceptedAt");

-- CreateIndex
CREATE INDEX "RiderRequest_status_idx" ON "RiderRequest"("status");

-- CreateIndex
CREATE INDEX "Trip_status_idx" ON "Trip"("status");

-- CreateIndex
CREATE INDEX "Trip_duration_idx" ON "Trip"("duration");

-- CreateIndex
CREATE INDEX "TripLocation_tripId_idx" ON "TripLocation"("tripId");

-- CreateIndex
CREATE INDEX "TripLocation_latitude_longitude_idx" ON "TripLocation"("latitude", "longitude");
