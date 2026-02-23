-- DropForeignKey
ALTER TABLE "Order" DROP CONSTRAINT "Order_riderRequestId_fkey";

-- AlterTable
ALTER TABLE "Order" ALTER COLUMN "invoiceId" DROP NOT NULL,
ALTER COLUMN "tripId" DROP NOT NULL,
ALTER COLUMN "riderRequestId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Order_orderNumber_idx" ON "Order"("orderNumber");

-- CreateIndex
CREATE INDEX "Order_customerId_idx" ON "Order"("customerId");

-- CreateIndex
CREATE INDEX "Order_zoneId_idx" ON "Order"("zoneId");

-- CreateIndex
CREATE INDEX "Order_invoiceId_idx" ON "Order"("invoiceId");

-- CreateIndex
CREATE INDEX "Order_tripId_idx" ON "Order"("tripId");

-- CreateIndex
CREATE INDEX "Order_riderRequestId_idx" ON "Order"("riderRequestId");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_riderRequestId_fkey" FOREIGN KEY ("riderRequestId") REFERENCES "RiderRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
