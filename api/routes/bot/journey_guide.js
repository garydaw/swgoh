import express from 'express';
const journeyGuideRouter = express.Router();
import journey_guide from "../../model/journeys.js";

journeyGuideRouter.get('', async (req, res) => {
    const page = req.query.page || 0;

    const guides = await journey_guide.getAvailable(page);

    res.json(guides);
});


export default journeyGuideRouter;
