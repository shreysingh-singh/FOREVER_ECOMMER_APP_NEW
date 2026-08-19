import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from "stripe";

// gateway initialize
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
//global variable
const currency = "inr";
const deliveryCharge = 10;

const placeOrder = async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;

    const orderData = {
      userId,
      items,
      address,
      amount,
      paymentMethod: "COD",
      payment: false,
      date: Date.now(),
    };

    const newOrder = new orderModel(orderData);
    await newOrder.save();

    await userModel.findByIdAndUpdate(userId, { cartData: {} });

    res.json({ success: true, message: "Order Placed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};
// const placeOrderStripe = async (req, res) => {
//      console.log("🔥 STRIPE FUNCTION CALLED");
//   try {
//     const { userId, items, amount, address, origin } = req.body;

//     const orderData = {
//       userId,
//       items,
//       address,
//       amount,
//       paymentMethod: "COD",
//       payment: false,
//       date: Date.now(),
//     };
//     // const line_items = items.map((item) => {
//     //   console.log("Item:", item);
//     //   console.log("Price:", item.price);
//     //   console.log("Price * 100:", item.price * 100);
//     //   console.log("Quantity:", item.quantity);

//     //   return {
//     //     price_data: {
//     //       currency: currency,
//     //       product_data: {
//     //         name: item.name,
//     //       },
//     //       unit_amount: item.price * 100,
//     //     },
//     //     quantity: item.quantity,
//     //   };
//     // });

//     const line_items = items.map((item) => ({
//       price_data: {
//         currency: currency,
//         product_data: {
//           name: item.name,
//         },
//         unit_amount: item.price * 100,
//       },
//       quantity: item.quantity,
//     }));
//     console.log("DELIVERY CHARGE:", deliveryCharge);
//     console.log("DELIVERY PRICE:", deliveryCharge.price);
//     console.log("DELIVERY PRICE * 100:", deliveryCharge.price * 100);

//     line_items.push({
//       price_data: {
//         currency: currency,
//         product_data: {
//           name: "Delivery charges",
//         },
//         unit_amount: deliveryCharge.price * 100,
//       },
//       quantity: 1,
//     });
//     const newOrder = new orderModel(orderData);
//     await newOrder.save();

//     const session = await stripe.checkout.sessions.create({
//       success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
//       cancel_url: `${origin}/verify?success=false&orderId=${newOrder._id}`,
//       line_items,
//       mode: "payment",
//     });
//     res.json({ success: true, session_url: session.url });
//   } catch (error) {
//     console.log(error);
//     res.json({ success: false, message: error.message });
//   }
// };

const placeOrderStripe = async (req, res) => {
  try {
    const { userId, items, amount, address, origin } = req.body;

    // Validate required data
    if (!userId) {
      return res.json({
        success: false,
        message: "User not authorized",
      });
    }

    if (!items || items.length === 0) {
      return res.json({
        success: false,
        message: "No items in order",
      });
    }

    if (!origin) {
      return res.json({
        success: false,
        message: "Origin is missing",
      });
    }

    // Delivery charge
    const deliveryCharge = 10;

    // Create Stripe line items
    const line_items = items.map((item) => {
      const price = Number(item.price);
      const quantity = Number(item.quantity);

      if (!Number.isFinite(price)) {
        throw new Error(`Invalid price for product: ${item.name}`);
      }

      if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error(`Invalid quantity for product: ${item.name}`);
      }

      return {
        price_data: {
          currency: currency,
          product_data: {
            name: item.name,
          },
          unit_amount: Math.round(price * 100),
        },
        quantity: quantity,
      };
    });

    // Add delivery charge
    line_items.push({
      price_data: {
        currency: currency,
        product_data: {
          name: "Delivery charges",
        },
        unit_amount: Math.round(deliveryCharge * 100),
      },
      quantity: 1,
    });

    // Create order in MongoDB
    const orderData = {
      userId,
      items,
      address,
      amount,
      paymentMethod: "Stripe",
      payment: false,
      date: Date.now(),
    };

    const newOrder = new orderModel(orderData);
    await newOrder.save();

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
      cancel_url: `${origin}/verify?success=false&orderId=${newOrder._id}`,
      line_items,
      mode: "payment",
    });

    return res.json({
      success: true,
      session_url: session.url,
    });
  } catch (error) {
    console.log("Stripe Error:", error);

    return res.json({
      success: false,
      message: error.message,
    });
  }
};

//Verify Stripe
const verifyStripe = async(req, res) => {
    const { userId, success, orderId} = req.body;
    try {

        if(success === 'true'){
            await orderModel.findByIdAndUpdate(orderId, {payment:true});
            await userModel.findByIdAndUpdate(userId, {cartData:{}});
            res.json({success:true})
        }else{
            await orderModel.findByIdAndDelete(orderId);
        }
    } catch (error) {
        console.log("Stripe Error:", error);

        return res.json({
          success: false,
          message: error.message,
        });
    }
}

const placeOrderRazorpay = async (req, res) => {};
const allOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({});
    res.json({ success: true, orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};
const userOrders = async (req, res) => {
  try {
    const { userId } = req.body;
    const orders = await orderModel.find({ userId });

    res.json({ success: true, orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};
const updateStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body;

    await orderModel.findByIdAndUpdate(orderId, { status });
    res.json({ success: true, message: "Status updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export {
  placeOrder,
  placeOrderStripe,
  placeOrderRazorpay,
  allOrders,
  userOrders,
  updateStatus,
  verifyStripe,
};
