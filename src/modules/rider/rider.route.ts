import { Router } from 'express';

import authenticateMiddleware from '@/shared/middleware/authenticate.middleware';
import validateRequest from '@/shared/middleware/validate-request.middleware';
import riderController from './rider.controller';
import riderDTO from './rider.dto';

const riderRoutes = Router();

// Make All Endpoints Private
riderRoutes.use(authenticateMiddleware);

riderRoutes
  .route('/')
  .get(validateRequest(riderDTO.getRidersList), riderController.getRiders)
  .post(validateRequest(riderDTO.createRider), riderController.createRider);

riderRoutes
  .route('/:riderId/shifts')
  .get(validateRequest(riderDTO.getRiderShiftsList), riderController.getRiderShifts)
  .post(validateRequest(riderDTO.createRiderShift), riderController.createRiderShift);

riderRoutes
  .route('/:riderId/shifts/:riderShiftId')
  .get(validateRequest(riderDTO.getRiderShiftById), riderController.getRiderShiftById)
  .patch(validateRequest(riderDTO.updateRiderShift), riderController.updateRiderShift)
  .delete(validateRequest(riderDTO.getRiderShiftById), riderController.deleteRiderShift);

riderRoutes
  .route('/:riderId/shifts/:riderShiftId/overtimes')
  .get(
    validateRequest(riderDTO.getRiderShiftOvertimesList),
    riderController.getRiderShiftOvertimes
  )
  .post(
    validateRequest(riderDTO.createRiderShiftOvertime),
    riderController.createRiderShiftOvertime
  );

riderRoutes
  .route('/:riderId/shifts/:riderShiftId/overtimes/:riderShiftOvertimeId')
  .get(
    validateRequest(riderDTO.getRiderShiftOvertimeById),
    riderController.getRiderShiftOvertimeById
  )
  .patch(
    validateRequest(riderDTO.updateRiderShiftOvertime),
    riderController.updateRiderShiftOvertime
  )
  .delete(
    validateRequest(riderDTO.getRiderShiftOvertimeById),
    riderController.deleteRiderShiftOvertime
  );

riderRoutes
  .route('/:riderId/shifts/:riderShiftId/breaks')
  .get(validateRequest(riderDTO.getRiderShiftBreaksList), riderController.getRiderShiftBreaks)
  .post(validateRequest(riderDTO.createRiderShiftBreak), riderController.createRiderShiftBreak);

riderRoutes
  .route('/:riderId/shifts/:riderShiftId/breaks/:riderShiftBreakId')
  .get(validateRequest(riderDTO.getRiderShiftBreakById), riderController.getRiderShiftBreakById)
  .patch(validateRequest(riderDTO.updateRiderShiftBreak), riderController.updateRiderShiftBreak)
  .delete(
    validateRequest(riderDTO.getRiderShiftBreakById),
    riderController.deleteRiderShiftBreak
  );

riderRoutes
  .route('/:riderId')
  .get(validateRequest(riderDTO.getRiderById), riderController.getRiderById)
  .patch(validateRequest(riderDTO.updateRider), riderController.updateRider)
  .delete(validateRequest(riderDTO.getRiderById), riderController.deleteRider);

riderRoutes
  .route('/basic')
  .get(validateRequest(riderDTO.getRidersList), riderController.getRidersList);

export default riderRoutes;
