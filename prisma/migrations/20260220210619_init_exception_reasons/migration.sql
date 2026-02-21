-- CreateTable
CREATE TABLE "RiderExceptionReason" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RiderExceptionReason_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoreExceptionReason" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StoreExceptionReason_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RiderExceptionReason_id_idx" ON "RiderExceptionReason"("id");

-- CreateIndex
CREATE INDEX "StoreExceptionReason_id_idx" ON "StoreExceptionReason"("id");
