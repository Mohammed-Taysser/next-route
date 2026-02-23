/*
  Warnings:

  - You are about to drop the column `riderRequestId` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the `RiderRequest` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "DispatchRequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'EXPIRED');

-- DropForeignKey
ALTER TABLE "Order" DROP CONSTRAINT "Order_riderRequestId_fkey";

-- DropIndex
DROP INDEX "Order_riderRequestId_idx";

-- AlterTable
ALTER TABLE "Order" DROP COLUMN "riderRequestId",
ADD COLUMN     "dispatchRequestId" BIGINT;

-- DropTable
DROP TABLE "RiderRequest";

-- DropEnum
DROP TYPE "RiderRequestStatus";

-- CreateTable
CREATE TABLE "DispatchRequest" (
    "id" BIGSERIAL NOT NULL,
    "acceptedAt" TIMESTAMP(3),
    "status" "DispatchRequestStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DispatchRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DispatchRequest_id_idx" ON "DispatchRequest"("id");

-- CreateIndex
CREATE INDEX "DispatchRequest_acceptedAt_idx" ON "DispatchRequest"("acceptedAt");

-- CreateIndex
CREATE INDEX "DispatchRequest_status_idx" ON "DispatchRequest"("status");

-- CreateIndex
CREATE INDEX "Order_dispatchRequestId_idx" ON "Order"("dispatchRequestId");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_dispatchRequestId_fkey" FOREIGN KEY ("dispatchRequestId") REFERENCES "DispatchRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
