import { Customer, DeliveryPartner } from "../../models/user.js";
import jwt from "jsonwebtoken";

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "1d" },
  );

  const refreshToken = jwt.sign(
    { userId: user?._id, role: user?.role },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "7d" },
  );

  return { accessToken, refreshToken };
};

export const loginCustomer = async (req, reply) => {
  try {
    const { phone } = req.body;

    let customer = await Customer.findOne({ phone });
    if (!customer) {
      customer = new Customer({
        phone,
        role: "Customer",
        isActived: true,
      });

      await customer.save();
    }

    const { accessToken, refreshToken } = generateTokens(customer);
    return reply.status(201).send({
      message: "Login Successfull.",
      accessToken,
      refreshToken,
      customer,
    });
  } catch (error) {
    console.log("customer login error", error);
    return reply.status(500).send({
      message: error,
    });
  }
};

export const loginDeliveryPartner = async (req, reply) => {
  try {
    const { email, password } = req.body;
    const deliveryPartner = await DeliveryPartner.findOne({ email });

    if (!deliveryPartner) {
      reply.status(404).send({
        message: "Delivery partner not found",
      });
    }

    const isPasswordMatch = password === deliveryPartner.password;

    if (!isPasswordMatch) {
      reply.status(400).send({
        message: "Invalid password",
      });
    }

    const { accessToken, refreshToken } = generateTokens(deliveryPartner);

    return reply.status(200).send({
      message: "Login successfull",
      accessToken,
      refreshToken,
      deliveryPartner,
    });
  } catch (error) {
    return reply.status(500).send({
      message: error,
    });
  }
};

export const refreshToken = async (req, reply) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return reply.status(400).send({
      message: "Refresh Token required.",
    });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    let user;

    if (decoded.role === "Customer") {
      user = await Customer.findById(decoded.userId);
    } else if (decoded.role === "DeliveryPartner") {
      user = await DeliveryPartner.findById(decoded.userId);
    } else {
      return reply.status(403).send({
        message: "Invalid role",
      });
    }

    if (!user) {
      return reply.status(404).send({
        message:
          decoded.role === "Customer"
            ? "User not found"
            : "Delivery partner not found",
      });
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

    return reply.status(200).send({
      message: "token refreshed",
      refreshToken: newRefreshToken,
      accessToken,
      user,
    });
  } catch (error) {
    return reply.status(500).send({
      message: error,
    });
  }
};

export const fetchUser = async (req, reply) => {
  try {
    const { userId, role } = req.user;
    let user;

    if (role === "Customer") {
      user = await Customer.findById(userId);
    } else if (role === "DeliveryPartner") {
      user = await DeliveryPartner.findById(userId);
    } else {
      return reply.status(403).send({ message: "Invalid role" });
    }

    if (!user) {
      return reply.status(404).send({
        message: "User not found",
      });
    }

    return reply.status(200).send({
      message: "User fetched successfully",
      user,
    });
  } catch (error) {
    return reply.status(500).send({
      message: error,
    });
  }
};

export const saveFcmToken = async (req, reply) => {
  const { userId, role } = req.user;
  const { fcmToken } = req.body;
  console.log("user fcm", userId);
  try {
    let user;
    if (role === "Customer") {
      user = await Customer.findById(userId);
    } else if (role === "DeliveryPartner") {
      user = await DeliveryPartner.findById(userId);
    } else {
      return reply.status(403).send({ message: "Invalid role" });
    }
    if (!user) {
      return reply.status(404).send({
        message: "User not found",
      });
    }
    user.fcmToken = fcmToken;
    await user.save();
    console.log("user", user);

    return reply.status(200).send({
      message: "Fcm token saved successfully",
    });
  } catch (error) {
    return reply.status(500).send({
      message: error,
    });
  }
};

export const saveInstallationId = async (req, reply) => {
  try {
    const { userId, role } = req.user;
    const { fid } = req.body;
    let user;

    if (role === "Customer") {
      user = await Customer.findById(userId);
    } else if (role === "DeliveryPartner") {
      user = await DeliveryPartner.findById(userId);
    }
    if (!user) {
      return reply.status(404).send({
        message: `${role === "Customer" ? "Customer" : "Delivery Partner"}
        } not found`,
      });
    }
    user.fid = fid;
    await user.save();
    return reply.status(200).send({
      success: true,
      message: "Firebase Installation ID saved successfully",
    });
  } catch (error) {
    return reply.status(500).send({
      message: error,
    });
  }
};
