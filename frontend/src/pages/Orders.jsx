import React, { useContext } from "react";
import Tittle from "../components/Tittle";
import { ShopContext } from "../context/ShopingContext";
import { useState } from "react";
import { useEffect } from "react";
import axios from "axios";

const Orders = () => {
  const { backend_URL, token,currency } = useContext(ShopContext);
  const [orderData, setOrderData] = useState([]);

  const loaderData = async () => {
    try {
      if (!token) {
        return null;
      } 
        const response = await axios.post(
          backend_URL + "/api/v1/order/userorders",
          {},
          { headers: { token } },
        );
        if(response.data.success){
          let allOrdersItems = [];
          response.data.orders.map((order) => {
            order.items.map((item) => {
              item['status'] = order.status;
              item["payment"] = order.payment;
              item["paymentMethod"] = order.paymentMethod;
              item['date'] = order.date;
              allOrdersItems.push(item)
            })
          });
          setOrderData(allOrdersItems.reverse())
          
        }
        
      
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    loaderData();
  }, [token]);
  return (
    <div className="border-t pt-16">
      <div className="text-2xl">
        <Tittle text1={"MY"} text2={"ORDERS"} />
      </div>
      <div>
        {orderData.map((item, index) => (
          <div
            key={index}
            className="py-4 border-t border-b text-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-4 "
          >
            <div className="flex items-start gap-6 text-sm">
              <img className="w-16 sm:w-20" src={item.image[0]} />
            </div>
            <div>
              <p className="sm:text-base font-medium">{item.name}</p>
              <div className="flex items-center text-gray-700 gap-3 mt-2 text-base">
                <p className="text-lg">
                  {currency}
                  {item.price}
                </p>
                <p>Quantity: {item.quantity}</p>
                <p>Size: {item.size}</p>
              </div>
              <p className="mt-2">
                <span className="text-gray-400">{new Date(item.date).toDateString()}</span>
              </p>
              <p className="mt-2">
                <span className="text-gray-400">Payment: {item.paymentMethod}</span>
              </p>
            </div>
            <div className="md:w-1/2 flex justify-between ">
              <div className="flex items-center gap-2">
                <p className="bg-green-600 rounded-full min-w-2 h-2"></p>
                <p>{item.status}</p>
              </div>
              <button onClick={loaderData} className="border px-4 py-2 text-sm font-medium rounded-sm text-gray-600">
                Track orders
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
