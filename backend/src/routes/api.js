import express from 'express';
import * as User from '../controllers/user.js';

const router = express.Router();

const timeLog = (req, res, next) => {
  console.log('Time: ', Date.now());
  next();
}
router.use(timeLog);

router.get('/healthcheck', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

router.get('/user/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.status(200).json({ user });
});

router.post('/user', async (req, res) => {
  const user = await User.create(req.body);
  res.status(201).json({ user });
});

export default router;
