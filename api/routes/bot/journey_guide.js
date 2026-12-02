import express from 'express';
const journeyGuideRouter = express.Router();
import journey_guide from "../../model/journeys.js";

journeyGuideRouter.get('', async (req, res) => {
    const page = req.query.page || 0;

    const guides = await journey_guide.getAvailable(page);

    res.json(guides);
});

journeyGuideRouter.get('/:base_id', async (req, res) => {
    const base_id = req.params.base_id;
    const guide = await journey_guide.getGuide(base_id);

    res.json(guide);
});


export default journeyGuideRouter;
