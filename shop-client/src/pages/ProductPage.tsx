import { useParams } from "react-router-dom";

const ProductPage = () => {
  const { id } = useParams();

  return (
    <div>
      <h2>Страница товара</h2>
      <p>ID: {id}</p>
    </div>
  );
};

export default ProductPage;