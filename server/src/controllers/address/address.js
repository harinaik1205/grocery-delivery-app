import { Customer } from "../../models.js";
import Address from "../../models/address.js";

// const unSetOtherDefaults = (customerId, addressId) => {
//   Address.updateMany(
//     {
//       customer: customerId,
//       _id: { $ne: addressId },
//       isDefault: true,
//     },
//     { $set: { isDefault: false } },
//   );
// };

export const addAddress = async (req, reply) => {
  try {
    const { userId } = req.user;
    const body = req.body;
    const user = await Customer.findById(userId);
    if (!user) {
      return reply.status(404).send({
        message: "User not found",
      });
    }
    const newAddress = new Address({
      customer: userId,
      ...body,
    });

    // const hasAddress = await Address.exists({ customer: userId });
    // if (!hasAddress) newAddress.isDefault = true;

    if (newAddress.isDefault) {
      await Address.updateMany(
        {
          customer: userId,
          _id: { $ne: newAddress._id },
          isDefault: true,
        },
        { $set: { isDefault: false } },
      );
    }

    await newAddress.save();
    return reply.stastu(201).json({
      success: true,
      message: "Address saved successfully",
      data: newAddress,
    });
  } catch (error) {
    console.log("error while saving address", error);
    return reply.status(500).send({
      message: error,
    });
  }
};

export const updateAddress = async (req, reply) => {
  try {
    const { userId } = req.user;
    const { addressId } = req.params;
    const body = req.body;
    const customer = await Customer.findById(userId);
    if (!customer) {
      return reply.status(404).send({
        message: "User not found",
      });
    }
    const updatedAddress = await Address.findOneAndUpdate(
      {
        _id: addressId,
        customer: userId,
      },
      {
        $set: body,
      },
      {
        new: true,
      },
    );

    if (!updatedAddress) {
      return reply.status(404).send({
        message: "Address not found",
      });
    }
    return reply.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: updatedAddress,
    });
  } catch (error) {
    console.log("error while updating address", error);
    return reply.status(500).send({
      message: error,
    });
  }
};

export const deleteAddress = async (req, reply) => {
  try {
    const { userId } = req.user;
    const { addressId } = req.params;
    const customer = await Customer.findById(userId);
    if (!customer) {
      return reply.status(404).send({
        message: "User not found",
      });
    }

    const deletedAddress = await Address.findOneAndDelete({
      _id: addressId,
      customer: userId,
    });
    if (!deletedAddress) {
      return reply.status(200).json({
        success: false,
        message: "Address not found",
      });
    }

    if (deletedAddress.isDefault) {
      await Address.findOneAndUpdate(
        { customer: userId },
        { $set: { isDefault: true } },
        { sort: { createdAt: -1 } },
      );
    }

    return reply.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    console.log("error while deleting address", error);
    return reply.status(500).send({
      message: error,
    });
  }
};

export const getAddressById = async (req, reply) => {
  try {
    const customerId = req.user.userId;
    const { addressId } = req.params;
    const customer = await Customer.findById(cutomerId);
    if (!customer) {
      return reply.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }
    const address = await Address.findOne({
      _id: addressId,
      customer: customerId,
    });

    if (!address) {
      return reply.status(404).json({
        success: false,
        message: "Address not found",
      });
    }
    return reply.status(200).json({
      success: true,
      message: "Address retrived successfully",
      data: address,
    });
  } catch (error) {
    console.log("error while getting address", error);
    return reply.status(500).send({
      message: error,
    });
  }
};

export const getAddresses = async (req, reply) => {
  try {
    const customerId = req.user.userId;

    const customer = await Customer.findById(cutomerId);
    if (!customer) {
      return reply.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }
    const addresses = await Address.find({
      customer: customerId,
    });

    if (!addresses) {
      return reply.status(404).json({
        success: false,
        message: "Address not found",
      });
    }
    return reply.status(200).json({
      success: true,
      message: "Addresses retrived successfully",
      data: addresses,
    });
  } catch (error) {
    console.log("error while getting addresses", error);
    return reply.status(500).send({
      message: error,
    });
  }
};
