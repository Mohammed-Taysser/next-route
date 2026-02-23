/*
  Warnings:

  - Added the required column `duration` to the `Trip` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "TripStatus" AS ENUM ('PENDING', 'STARTED', 'ENDED');

-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "submittedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "duration" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "status" "TripStatus" NOT NULL DEFAULT 'STARTED';
