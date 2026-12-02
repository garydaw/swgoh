import express from 'express';
import botAuthMiddleware from "./middleware/botAuth.js"
import generalRouter from './routes/bot/general.js';
import journeyGuideRouter from './routes/bot/journey_guide.js';
import roteRouter from './routes/bot/rote.js';


const botRouter = express.Router();
botRouter.use(botAuthMiddleware);

botRouter.use("/general", generalRouter);
botRouter.use("/journey_guide", journeyGuideRouter);
botRouter.use("/rote", roteRouter);


export default botRouter;
