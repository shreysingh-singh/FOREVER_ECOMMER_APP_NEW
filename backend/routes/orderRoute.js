import express, { Router } from 'express'
import adminAuthMiddleware from '../middleware/adminAuth.js';
import { allOrders, placeOrder, placeOrderRazorpay, placeOrderStripe, updateStatus, userOrders, verifyRazorPay, verifyStripe } from '../controllers/orderControllers.js';
import authUser from '../middleware/auth.js';

const orderRouter = express.Router();

//Admin Features
orderRouter.post('/list', adminAuthMiddleware, allOrders);
orderRouter.post('/status', adminAuthMiddleware, updateStatus);

//Payment Feature
orderRouter.post("/place", authUser, placeOrder);
orderRouter.post("/stripe", authUser, placeOrderStripe);
orderRouter.post("/razorpay", authUser, placeOrderRazorpay);

//User Feature 
orderRouter.post('/userorders', authUser, userOrders);

// verify Payment
orderRouter.post("/verifyStripe", authUser, verifyStripe);
orderRouter.post("/verifyRazorpay", authUser, verifyRazorPay);

export default orderRouter;