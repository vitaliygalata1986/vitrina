import { GoodsItemProps } from './GoodsItem.props';
import { handleAddToCart } from '../../redux/slices/cartSlice';
import { useDispatch } from 'react-redux';
import Button from '../Button/Button';
import { AppDispatch } from '../../redux/store';

function GoodsItem({
  id,
  displayName,
  displayDescription,
  priceProduct,
  imageUrl,
}: GoodsItemProps) {
  const fallbackImage = `${import.meta.env.BASE_URL}default-image.jpg`;
  const dispatch = useDispatch<AppDispatch>();

  return (
    <div className="card">
      <div className="card-image">
        <img
          alt={displayName}
          src={imageUrl || fallbackImage}
          onError={({ currentTarget }) => {
            if (currentTarget.getAttribute('src') !== fallbackImage) {
              currentTarget.src = fallbackImage;
            }
          }}
        />
      </div>
      <div className="card-content">
        <span className="card-title">{displayName}</span>
        {displayDescription && <p>{displayDescription}</p>}
      </div>
      <div className="card-action">
        <Button
          className="btn"
          onClick={() =>
            dispatch(
              handleAddToCart({
                id,
                displayName,
                priceProduct,
              })
            )
          }
        >
          Купить
        </Button>
        <span className="right card__price">{priceProduct} V-Bucks</span>
      </div>
    </div>
  );
}

export { GoodsItem };
