import React from "react";
import { useContext } from "react";
import { ShopContext } from "../context/ShopingContext";
import { useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const Verify = () => {
  const { navigate, backend_URL, token, setCartItems } =
    useContext(ShopContext);

  const [searchParams] = useSearchParams();

  const success = searchParams.get("success");
  const orderId = searchParams.get("orderId");

  const verifyPayment = async () => {
    try {
      console.log("1. verifyPayment called");

      if (!token) {
         console.log("2. TOKEN IS MISSING");
        return;
      }

      console.log("3. Token exists:", token);
      console.log("4. success:", success);
      console.log("5. orderId:", orderId);
      console.log("6. backend URL:", backend_URL);

      const response = await axios.post(
        backend_URL + "/api/v1/order/verifyStripe",
        {
          success,
          orderId,
        },
        {
          headers: { token },
        },
      );
      console.log("VERIFY RESPONSE:", response.data);

      if (response.data.success) {
        console.log("8. Payment successful");
        setCartItems({});
        navigate("/orders");
      } else {
        navigate("/cart");
      }
    } catch (error) {
      navigate("/cart");
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
      
    }
  };

  useEffect(() => {
    verifyPayment();
  }, [token]);

  return <div>Verifying payment...</div>;
};
export default Verify;
