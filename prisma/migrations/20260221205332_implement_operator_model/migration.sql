/*
  Warnings:

  - Added the required column `hubId` to the `Rider` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tripId` to the `Rider` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Rider" ADD COLUMN     "hubId" BIGINT NOT NULL,
ADD COLUMN     "isAvailable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "tripId" BIGINT NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "avatar" TEXT NOT NULL DEFAULT '/images/avatar.png';

-- CreateTable
CREATE TABLE "Operator" (
    "id" BIGSERIAL NOT NULL,
    "userId" BIGINT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Operator_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Operator_userId_key" ON "Operator"("userId");

-- AddForeignKey
ALTER TABLE "Operator" ADD CONSTRAINT "Operator_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Rider" ADD CONSTRAINT "Rider_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Rider" ADD CONSTRAINT "Rider_hubId_fkey" FOREIGN KEY ("hubId") REFERENCES "Hub"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
