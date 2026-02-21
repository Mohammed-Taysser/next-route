-- CreateTable
CREATE TABLE "RiderShift" (
    "id" BIGSERIAL NOT NULL,
    "riderId" BIGINT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3) NOT NULL,
    "duration" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RiderShift_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RiderShiftOvertime" (
    "id" BIGSERIAL NOT NULL,
    "riderShiftId" BIGINT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3) NOT NULL,
    "duration" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RiderShiftOvertime_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RiderShiftBreak" (
    "id" BIGSERIAL NOT NULL,
    "riderShiftId" BIGINT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3) NOT NULL,
    "duration" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RiderShiftBreak_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RiderShift_startedAt_key" ON "RiderShift"("startedAt");

-- CreateIndex
CREATE INDEX "RiderShift_id_idx" ON "RiderShift"("id");

-- CreateIndex
CREATE INDEX "RiderShiftOvertime_id_idx" ON "RiderShiftOvertime"("id");

-- CreateIndex
CREATE INDEX "RiderShiftBreak_id_idx" ON "RiderShiftBreak"("id");

-- AddForeignKey
ALTER TABLE "RiderShift" ADD CONSTRAINT "RiderShift_riderId_fkey" FOREIGN KEY ("riderId") REFERENCES "Rider"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "RiderShiftOvertime" ADD CONSTRAINT "RiderShiftOvertime_riderShiftId_fkey" FOREIGN KEY ("riderShiftId") REFERENCES "RiderShift"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "RiderShiftBreak" ADD CONSTRAINT "RiderShiftBreak_riderShiftId_fkey" FOREIGN KEY ("riderShiftId") REFERENCES "RiderShift"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
