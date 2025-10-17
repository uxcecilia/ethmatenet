import mongoose, { Schema } from "mongoose";
import { RandomUUID } from "node:crypto";

const PointSchema = new Schema({
  userId: { type: String, required: true, default: () => RandomUUID() },
  quantity: { type: Number, required: true },
});

const Point = mongoose.model("Point", PointSchema);

export default Point;
