/*
  Warnings:

  - You are about to drop the column `coordinates` on the `Customer` table. All the data in the column will be lost.
  - You are about to drop the column `coordinates` on the `Hub` table. All the data in the column will be lost.
  - You are about to drop the column `coordinates` on the `Store` table. All the data in the column will be lost.
  - You are about to drop the column `coordinates` on the `TripLocation` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Customer" DROP COLUMN "coordinates";

-- AlterTable
ALTER TABLE "Hub" DROP COLUMN "coordinates";

-- AlterTable
ALTER TABLE "Store" DROP COLUMN "coordinates";

-- AlterTable
ALTER TABLE "TripLocation" DROP COLUMN "coordinates";
