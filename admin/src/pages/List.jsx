import axios from 'axios';
import  { useEffect, useState } from 'react'
import { backend_URL, currency } from '../App';
import { toast } from 'react-toastify';

function List({token}) {
  const [list, setList] = useState([]);

  const fetchList = async() => {
    try {
      const response = await axios.get(backend_URL + "/api/v1/product/list");
      if(response.data.success){
        setList(response.data.products);
      }else{
        toast.error(error.response?.data?.msg || error.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.msg || error.message);
      
    }
  }
  const removeProduct = async(id) => {
    try {
      const response = await axios.post(backend_URL + "/api/v1/product/remove", { id }, {headers:{token}});

      if(response.data.success){
        toast.success(response.data.msg || response?.data?.message);
        await fetchList();
      }
      else{
        toast.error(response.data.msg || response?.data?.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    }
  }

  useEffect(() => {
    fetchList()
  },[])
  return (
    <>
      <p className='mb-2'>All Products Lists</p>
      <div className='flex flex-col  gap-2'>  
         {/* -----------List Table ----------- */}
         <div className='hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1fr] items-center py-1 px-2 border bg-gray-200 text-sm '>
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b className='text-center'>Action</b>
         </div>
            {/* -------------List Items ------------- */}
            {
              list.map((item,index) => (
                <div key={index} className='grid grid-cols-[1fr_3fr_1fr] md:grid-cols-[1fr_3fr_1fr_1fr_1fr] items-center text-sm py-1 px-2 gap-2 border'>
                  <img className='w-12' src={item.image[0]} alt="" />
                  <p>{item.name}</p>
                  <p>{item.category}</p>
                  <p>{currency}{item.price}</p>
                  <p onClick={() => removeProduct(item._id)} className='text-right md:text-center cursor-pointer text-lg'>X</p>
                </div>
              )) 
            }
      </div>
    </>
  )
}

export default List
