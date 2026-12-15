import { Router, type IRouter } from "express";
import healthRouter from "./health";
import mobilityRouter from "./mobility";

const router: IRouter = Router();

router.use(healthRouter);
router.use(mobilityRouter);

export default router;
