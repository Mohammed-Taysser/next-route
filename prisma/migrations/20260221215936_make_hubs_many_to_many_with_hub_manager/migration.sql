/*
  Warnings:

  - You are about to drop the column `hubManagerId` on the `Hub` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Hub" DROP CONSTRAINT "Hub_hubManagerId_fkey";

-- AlterTable
ALTER TABLE "Hub" DROP COLUMN "hubManagerId";

-- AlterTable
ALTER TABLE "Rider" ALTER COLUMN "tripId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "_HubToHubManager" (
    "A" BIGINT NOT NULL,
    "B" BIGINT NOT NULL,

    CONSTRAINT "_HubToHubManager_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_HubToHubManager_B_index" ON "_HubToHubManager"("B");

-- AddForeignKey
ALTER TABLE "_HubToHubManager" ADD CONSTRAINT "_HubToHubManager_A_fkey" FOREIGN KEY ("A") REFERENCES "Hub"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_HubToHubManager" ADD CONSTRAINT "_HubToHubManager_B_fkey" FOREIGN KEY ("B") REFERENCES "HubManager"("id") ON DELETE CASCADE ON UPDATE CASCADE;
