import express from 'express';
import * as FriendRequest from '../controllers/friend.js';

const router = express.Router();

router.post('/request', async (req, res) => {
  try {
    const { username, referrerCode } = req.body;
    const user = await FriendRequest.addFriendRequest({
      sender: req.user,
      receiverUsername: username,
      referrerCode,
    });
    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

router.post('/accept', async (req, res) => {
  try {
    const { senderId, receiverId } = req.body;
    const user = await FriendRequest.acceptFriendRequest({ senderId, receiverId });
    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

export default router;
