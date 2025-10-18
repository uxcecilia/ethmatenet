import User from "../models/user.js";
import Interaction from "../models/interaction.js";
import FriendRequestSchema from "../models/friend-request.js";
import { generateCryptoCode } from "../helpers/string-utils.js";
import { INTERACTION_POINTS, INTERACTION_TYPES } from "../helpers/constants.js";

/**
 * Creates a new user
 * @param {Object} user - The user data
 * @param {string} user.email - The user's email
 * @param {string} user.username - The user's username
 * @param {string} user.password - The user's password
 * @param {string} [user.walletAddress] - The user's wallet address
 * @param {string} [user.referrerCode] - The referral code of the user who referred this user
 * @returns {Promise<User>} - The created user
 */
export async function create(user) {
  const { email, username, password, walletAddress, referrerCode } = user;
  try {
    const newUser = await User.create({
      email,
      username,
      password,
      walletAddress,
      referralCode: generateCryptoCode(),
    });

    await Interaction.create({
      userId: newUser.userId,
      type: INTERACTION_TYPES.SIGNUP,
      pointValue: INTERACTION_POINTS.SIGNUP,
    });

    if (referrerCode) {
      const referrer = await User.findOne({ referralCode: referrerCode });
      if (!referrer) {
        return newUser;
      }
      await Interaction.create({
        userId: referrer.userId,
        type: INTERACTION_TYPES.REFERRAL_BONUS,
        pointValue: INTERACTION_POINTS.REFERRAL_BONUS,
      });

      await FriendRequestSchema.create({
        senderId: newUser.userId,
        receiverId: referrer.userId,
        status: 'PENDING',
      });
    }

    return newUser;
  } catch (error) {
    throw new Error(error.message);
  }
};

export async function findById(userId) {
  return User.findOne({ userId });
};

export async function findByEmail(email) {
  return User.findOne({ email });
};

/**
 * Sends a friend request to the user with the given username or referral code.
 * @param {Object} params
 * @param {User} params.sender - The user sending the friend request
 * @param {string} params.receiverUsername - The username of the user to add as a friend
 * @param {string} [params.referrerCode] - The referral code of the user who referred the sender
 */
export async function addFriendRequest({ sender, receiverUsername, referrerCode }) {
  if (referrerCode) {
    const referrer = await User.findOne({ referralCode: referrerCode });
    if (referrer) {
      const friendRequest = await FriendRequestSchema.create({
        senderId: sender.userId,
        receiverId: referrer.username,
        status: 'PENDING',
      });
      return friendRequest;
    }
  }

  const receiver = await User.findOne({ username: receiverUsername });
  if (!receiver) {
    throw new Error('User not found');
  }
  const friendRequest = await FriendRequestSchema.create({
    senderId: sender.userId,
    receiverId: receiver.username,
    status: 'PENDING',
  });
  return friendRequest;
};

/**
 * 
 * Accepts a friend request from the user with the given username or referral code.
 * @param {Object} params
 * @param {User} params.sender - The user who sent the friend request
 * @param {string} params.receiverUsername - The username of the user accepting the friend request
 * @param {string} [params.referrerCode] - The referral code of the user who referred the sender
 * @returns {Promise<User>} - The user who accepted the friend request
 */
export async function acceptFriendRequest({ sender, receiverUsername, referrerCode }) {
  let receiver;
  if (referrerCode) {
    receiver = await User.findOne({ referralCode: referrerCode });
  } else {
    receiver = await User.findOne({ username: receiverUsername });
  }
  if (!receiver) {
    throw new Error('User not found');
  }
  const friendRequest = await FriendRequestSchema.findOneAndUpdate(
    { senderId: sender.userId, receiverId: receiver.userId, status: 'PENDING' },
    { status: 'ACCEPTED' },
    { new: true }
  );
  if (!friendRequest) {
    throw new Error('Friend request not found');
  } 
  return receiver;
};
