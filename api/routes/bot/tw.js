import express from 'express';
const twRouter = express.Router();
import tw_counters from "../../model/tw_counters.js";

twRouter.get('/counter', async (req, res) => {
    const page = req.query.page || 0;

    const counters = await tw_counters.getAvailable(page);

    res.json(counters);
});

twRouter.get('/counter/:base_id', async (req, res) => {
    const base_id = req.params.base_id;
    const counter = await tw_counters.getCounter(base_id);

    res.json(counter);
});


export default twRouter;
