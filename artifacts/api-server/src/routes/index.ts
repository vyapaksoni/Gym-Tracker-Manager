import { Router, type IRouter } from "express";
import healthRouter from "./health";
import syncRouter from "./sync";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(syncRouter);
router.use("/auth", authRouter);

export default router;
