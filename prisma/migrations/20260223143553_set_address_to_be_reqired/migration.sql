-- AlterTable
ALTER TABLE "Customer" ALTER COLUMN "address" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Hub" ALTER COLUMN "address" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Order" ALTER COLUMN "address" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Store" ALTER COLUMN "address" DROP DEFAULT;
