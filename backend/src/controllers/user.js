import User from "../models/user.js";

export async function create(user) {
  const { email, username, password } = user;
  const newUser = await User.create({ email, username, password });
  return newUser;
};

export async function findById(userId) {
  return User.findOne({ userId });
};

export async function findByEmail(email) {
  return User.findOne({ email });
};

export async function findByUsername(username) {
  return User.findOne({ username });
};
