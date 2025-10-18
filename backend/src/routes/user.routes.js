import express from 'express';
import * as User from '../controllers/user.js';
import * as Points from '../controllers/points.js';

const router = express.Router();

router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error', message: error.message });
  } 
});

router.get('/points/:userId', async (req, res) => {
  try {
    const points = await Points.getPoints(req.params.userId);
    res.status(200).json({ points });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error', message: error.message });
  } 
});

export default router;
