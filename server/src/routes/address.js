import {
  addAddress,
  deleteAddress,
  getAddressById,
  getAddresses,
  updateAddress,
} from "../controllers/address/address.js";
import { verifyToken } from "../middleware/auth.js";

export const addressRoutes = async (fastify, options) => {
  fastify.addHook("preHandler", async (req, reply) => {
    const isAuthenticated = await verifyToken(req, reply);
    if (!isAuthenticated) {
      return reply.status(401).send({ message: "Unauthorized" });
    }
  });

  fastify.get("/addresses", getAddresses);
  fastify.get("/address/:addressId", getAddressById);
  fastify.post("/address", addAddress);
  fastify.patch("/address/:addressId", updateAddress);
  fastify.delete("/address/:addressId", deleteAddress);
};
