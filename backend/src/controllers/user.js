import User from "../models/user.js";
import FriendRequest from "../models/friend-request.js";
import { createInteraction } from "../components/interaction.js";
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

    await createInteraction({
      userId: newUser.userId,
      type: INTERACTION_TYPES.SIGNUP,
      pointValue: INTERACTION_POINTS.SIGNUP,
    });

    if (referrerCode) {
      const referrer = await User.findOne({ referralCode: referrerCode });
      if (!referrer) {
        return newUser;
      }
      await createInteraction({
        userId: referrer.userId,
        type: INTERACTION_TYPES.REFERRAL_BONUS,
        pointValue: INTERACTION_POINTS.REFERRAL_BONUS,
      });

      await FriendRequest.create({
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
