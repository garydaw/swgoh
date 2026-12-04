import express from 'express';
import botAuthMiddleware from "./middleware/botAuth.js"
import generalRouter from './routes/bot/general.js';
import journeyGuideRouter from './routes/bot/journey_guide.js';
import roteRouter from './routes/bot/rote.js';
import twRouter from './routes/bot/tw.js';


const botRouter = express.Router();
botRouter.use(botAuthMiddleware);

botRouter.use("/general", generalRouter);
botRouter.use("/journey_guide", journeyGuideRouter);
botRouter.use("/rote", roteRouter);
botRouter.use("/tw", twRouter);


export default botRouter;
