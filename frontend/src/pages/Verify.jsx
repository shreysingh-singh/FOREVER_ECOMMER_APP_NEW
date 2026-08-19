import React from 'react'
import { useContext } from 'react'
import { ShopContext } from '../context/ShopingContext'
import { useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import axios from 'axios'
import { toast } from 'react-toastify';

const Verify = () => {
  const { navigate, backend_URL, token, setCartItems } =
    useContext(ShopContext);

  const [searchParams] = useSearchParams();

  const success = searchParams.get("success");
  const orderId = searchParams.get("orderId");

  const verifyPayment = async () => {
    try {
      if (!token) {
        return;
      }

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

      if (response.data.success) {
        setCartItems({});
        navigate("/orders");
      } else {
        navigate("/cart");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    verifyPayment();
  }, [token]);

  return <div>Verifying payment...</div>;
};
export default Verify
