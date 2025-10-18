import User from '../models/user.js';

/**
 * Compares a candidate password with the stored password for a user.
 * @param {string} identifier - The user's email or username or userId.
 * @param {string} candidatePassword - The password to check.
 * @param {'email'|'username'|'userId'} [by='email'] - The field to search by.
 * @returns {Promise<boolean>} - True if the password matches, false otherwise.
 */
export async function verifyUserPassword(identifier, candidatePassword, by = 'email') {
  let user;
  if (by === 'email') {
    user = await User.findOne({ email: identifier });
  } else if (by === 'username') {
    user = await User.findOne({ username: identifier });
  } else if (by === 'userId') {
    user = await User.findOne({ userId: identifier });
  }
  if (!user) return false;
  return user.comparePassword(candidatePassword);
}
