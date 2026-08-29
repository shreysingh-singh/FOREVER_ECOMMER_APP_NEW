import React, { useContext, useState } from 'react'
import Tittle from '../components/Tittle'
import CartTotal from '../components/CartTotal';
import { assets } from '../assets/assets';
import { ShopContext } from '../context/ShopingContext';
import axios from 'axios';
import { toast } from 'react-toastify';

function PlaceOrder() {
  const [method, setMethod] = useState('cod');
  const { navigate, backend_URL, token, cartItems, setCartItems, getCartAmount, delivery_fee, products} = useContext(ShopContext);

  const [formData, setFormData] = useState({
    firstName:'',
    lastName:'',
    email:'',
    street:'',
    city:'',
    state:'',
    zipcode:'',
    country:'',
    phone:''
  });

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;

    setFormData(data => ({...data,[name]:value}));
  } 

  const initPay = (order) => {
    const options = {
      key: import.meta.env.VITE_RAZOR_PAY_ID,
      amount: order.amount,
      currency: order.currency,
      name: 'Order Payment',
      description: 'Order Payment',
      order_id: order.id,
      receipt: order.receipt,
      handler: async(response) => {
        console.log(response);

        try {
          const { data } = await axios.post(
            backend_URL + "/api/v1/order/verifyRazorpay", response , {headers:{token}}
          );
          if(data.success){
            navigate('/orders');
            setCartItems({});
          }
        } catch (error) {
          console.log(error);
          toast.error(error.message)
        }
        
      }
    };
    const rzp = new window.Razorpay(options);
    rzp.open()
  }

  const onSubmitHandler = async(event) => {
    event.preventDefault();
    try {
      let orderItems = [];

      for(const items in cartItems){
        for(const item in cartItems[items]){
          if(cartItems[items][item] > 0){
            const itemInfo = structuredClone(products.find(product => product._id === items));
            if(itemInfo){
              itemInfo.size = item
              itemInfo.quantity = cartItems[items][item]
              orderItems.push(itemInfo)
            }
          }
        }
      }
      let orderData = {
        address: formData,
        items: orderItems,
        origin: window.location.origin,
        amount: getCartAmount() + delivery_fee
      }
      switch (method) {
        case "cod":
          const response = await axios.post(
            backend_URL + "/api/v1/order/place",
            orderData,
            { headers: { token } },
          );
          if (response.data.success) {
            setCartItems({});
            navigate("/orders");
          } else {
            toast.error(response.data.message);
          }

          break;

        case "stripe":
          const responsestripe = await axios.post(
            backend_URL + "/api/v1/order/stripe",
            orderData,
            { headers: { token } },
          );
          if (responsestripe.data.success) {
            const { session_url } = responsestripe.data;
            window.location.replace(session_url);
          } else {
            toast.error(responsestripe.data.message);
          }

          break;

        case "razorpay":
          try {
            const responseRazorpay = await axios.post(
              backend_URL + "/api/v1/order/razorpay",
              orderData,
              {
                headers: {
                  token,
                },
              },
            );

            if (responseRazorpay.data.success) {
              initPay(responseRazorpay.data.order);
            } else {
              console.log("RAZORPAY FAILED:", responseRazorpay.data.message);
            }
          } catch (error) {
            console.log("RAZORPAY ERROR:", error);
            console.log("ERROR RESPONSE:", error.response?.data);
          }

          break;

        default:
          break;
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
      
    }
  }
  return (
    <form onSubmit={onSubmitHandler} className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t">
      {/* ---------------Left Side ---------- */}
      <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">
        <div className="text-xl sm:text-2xl my-3">
          <Tittle text1={"DELIVERY"} text2={"INFORMATION"} />
        </div>
        <div className="flex gap-3">
          <input
            onChange={onChangeHandler}
            name="firstName"
            value={formData.firstName}
            placeholder="First name"
            type="text"
            required
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full "
          />
          <input
            onChange={onChangeHandler}
            name="lastName"
            value={formData.lastName}
            placeholder="Last name"
            type="text"
            required
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full "
          />
        </div>
        <input
          onChange={onChangeHandler}
          name="email"
          value={formData.email}
          placeholder="Email address"
          type="email"
          required
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full "
        />
        <input
          onChange={onChangeHandler}
          name="street"
          value={formData.street}
          placeholder="Street"
          type="text"
          required
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full "
        />
        <div className="flex gap-3">
          <input
            onChange={onChangeHandler}
            name="city"
            value={formData.city}
            placeholder="City"
            type="text"
            required
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full "
          />
          <input
            onChange={onChangeHandler}
            name="state"
            value={formData.state}
            placeholder="State"
            type="text"
            required
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full "
          />
        </div>
        <div className="flex gap-3">
          <input
            onChange={onChangeHandler}
            name="zipcode"
            value={formData.zipcode}
            placeholder="Zipcode"
            type="number"
            required
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full "
          />
          <input
            onChange={onChangeHandler}
            name="country"
            value={formData.country}
            placeholder="Country"
            type="text"
            required
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full "
          />
        </div>
        <input
          onChange={onChangeHandler}
          name="phone"
          value={formData.phone}
          placeholder="Phone"
          type="number"
          required
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full "
        />
      </div>
      {/* -----------------Right Side ----------------- */}
      <div className="mt-8">
        <div className="mt-8 min-w-80">
          <CartTotal />
        </div>
        <div className="mt-12">
          <Tittle text1={"PAYMET"} text2={"METHOD"} />

          {/* -------------Payment Methode Section ----------- */}
          <div className="flex flex-col gap-3 lg:flex-row">
            <div
              onClick={() => setMethod("stripe")}
              className="flex items-center gap-3 border p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full ${method === "stripe" ? "bg-green-600" : ""}`}
              ></p>
              <img src={assets.stripe_logo} className="h-5 mx-4" alt="" />
            </div>
            <div
              onClick={() => setMethod("razorpay")}
              className="flex items-center gap-3 border p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full ${method === "razorpay" ? "bg-green-600" : ""}`}
              ></p>
              <img src={assets.razorpay_logo} className="h-5 mx-4" alt="" />
            </div>
            <div
              onClick={() => setMethod("cod")}
              className="flex items-center gap-3 border p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full ${method === "cod" ? "bg-green-600" : ""}`}
              ></p>
              <p className="text-gray-500 text-sm font-medium mx-4">
                CASH ON DELIVERY
              </p>
            </div>
          </div>
          <div className="w-full text-end mt-8">
            <button
            type='submit'
              className="bg-black text-white px-16 py-3 text-sm "
            >
              PLACE ORDER
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

export default PlaceOrder
