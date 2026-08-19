
import { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopingContext'
import Tittle from './Tittle';
import ProductItem from './ProductItem';


function LatestCollection() {
    const { products } = useContext(ShopContext);
    const [latestProducts , setLatestProducts] = useState([]);


    useEffect(() => {
        setLatestProducts(products.slice(0,10));
    },[products])
    
  return (
    <div className="my-10">
      <div className="text-center py-8 text-3xl">
        <Tittle text1={"LATEST"} text2={"COLLECTIONS"} />
        <p className="w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600">
          Lorem Ipsum is supply dummy text of the printing and typesetting
          industry. Lorem Ispum hase been the.
        </p>
      </div>
      {/* Rendring Products  */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
        {latestProducts.map((item, index) => (
          <ProductItem
            key={index}
            id={item._id}
            image={item.image}
            name={item.name}
            price={item.price}
          />
        ))} 
      </div>
    </div>
  );
}

export default LatestCollection
