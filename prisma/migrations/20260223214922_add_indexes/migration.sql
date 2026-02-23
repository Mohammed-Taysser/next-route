-- CreateIndex
CREATE INDEX "RiderExceptionReason_name_idx" ON "RiderExceptionReason"("name");

-- CreateIndex
CREATE INDEX "RiderExceptionReason_isActive_idx" ON "RiderExceptionReason"("isActive");

-- CreateIndex
CREATE INDEX "RiderShift_riderId_idx" ON "RiderShift"("riderId");

-- CreateIndex
CREATE INDEX "RiderShift_startedAt_idx" ON "RiderShift"("startedAt");

-- CreateIndex
CREATE INDEX "RiderShift_endedAt_idx" ON "RiderShift"("endedAt");

-- CreateIndex
CREATE INDEX "RiderShift_duration_idx" ON "RiderShift"("duration");

-- CreateIndex
CREATE INDEX "RiderShiftBreak_riderShiftId_idx" ON "RiderShiftBreak"("riderShiftId");

-- CreateIndex
CREATE INDEX "RiderShiftBreak_startedAt_idx" ON "RiderShiftBreak"("startedAt");

-- CreateIndex
CREATE INDEX "RiderShiftBreak_createdAt_idx" ON "RiderShiftBreak"("createdAt");

-- CreateIndex
CREATE INDEX "RiderShiftBreak_endedAt_idx" ON "RiderShiftBreak"("endedAt");

-- CreateIndex
CREATE INDEX "RiderShiftOvertime_riderShiftId_idx" ON "RiderShiftOvertime"("riderShiftId");

-- CreateIndex
CREATE INDEX "RiderShiftOvertime_startedAt_idx" ON "RiderShiftOvertime"("startedAt");

-- CreateIndex
CREATE INDEX "RiderShiftOvertime_createdAt_idx" ON "RiderShiftOvertime"("createdAt");

-- CreateIndex
CREATE INDEX "RiderShiftOvertime_endedAt_idx" ON "RiderShiftOvertime"("endedAt");

-- CreateIndex
CREATE INDEX "StoreExceptionReason_name_idx" ON "StoreExceptionReason"("name");

-- CreateIndex
CREATE INDEX "StoreExceptionReason_isActive_idx" ON "StoreExceptionReason"("isActive");
