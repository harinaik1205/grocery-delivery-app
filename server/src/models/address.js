import mongoose, { Schema } from "mongoose";

const addressSchema = new Schema(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    lable: {
      type: String,
      enum: ["Home", "Work", "Other"],
      default: "Home",
      required: true,
    },
    houseNo: {
      type: String,
      required: true,
    },
    building: {
      type: String,
      required: true,
    },
    landMark: {
      type: String,
    },
    receiverName: { type: String, required: true, trim: true, maxlength: 60 },
    receiverPhone: {
      type: String,
      required: true,
      match: [/^[6-9]\d{9}$/, "Invalid mobile number"],
    },
    address: {
      type: String,
      required: true,
    },
    coordinates: {
      latitude: {
        type: Number,
        required: true,
      },
      longitude: {
        type: Number,
        required: true,
      },
    },
    isDefault: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  { timestamps: true },
);

const Address = mongoose.model("Address", addressSchema);
export default Address;
