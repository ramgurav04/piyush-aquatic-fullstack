import React, { useState } from 'react';
import { ArrowLeft, Fish } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { CustomerLayout } from '@/layouts/CustomerLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { useAuth } from '@/hooks/useAuth';
import { useCommerce } from '@/hooks/useCommerce';
import { fishService } from '@/services';
import { getServiceErrorMessage } from '@/services/http/errorMessage';

const ProductDetailsContent: React.FC<{ id?: string }> = ({ id }) => {
  const { user } = useAuth();
  const { addToCart } = useCommerce();
  const [notice, setNotice] = useState('');
  const productQuery = useQuery({
    queryKey: ['catalog', 'product', id],
    enabled: Boolean(id),
    queryFn: () => {
      if (!id) throw new Error('Product ID is required.');
      return fishService.getProductById(id);
    },
  });
  const product = productQuery.data;

  if (productQuery.isLoading) {
    return <p className="admin-table-message" role="status">Loading fish details…</p>;
  }
  if (productQuery.error) {
    return <p className="form-error" role="alert">{getServiceErrorMessage(productQuery.error)}</p>;
  }
  if (!product) {
    return <div className="empty-panel"><Fish size={25} /><b>Fish not found</b><span>This product is not in the current catalog.</span><Link className="button button-outline" to="/products">Back to collection</Link></div>;
  }

  return <section className="management-panel product-details-panel">
    <Link className="back-link" to="/products"><ArrowLeft size={16} /> Fish collection</Link>
    <div className="product-detail-grid">
      <img className="product-detail-image" src={product.imageUrl} alt={product.name} />
      <div className="product-detail-content">
        <span className="eyebrow">{product.category}</span>
        <h1>{product.name}</h1>
        <p className="product-scientific-name"><i>{product.scientificName}</i></p>
        <p>{product.description}</p>
        <p className="product-detail-availability">{product.availability}</p>
        <p className="product-detail-price">{product.demoPriceLabel}</p>
        <dl className="product-care-list">
          {product.careLevel && <div><dt>Care level</dt><dd>{product.careLevel}</dd></div>}
          {product.tempRangeCelsius && <div><dt>Temperature</dt><dd>{product.tempRangeCelsius}</dd></div>}
          {product.phRange && <div><dt>pH range</dt><dd>{product.phRange}</dd></div>}
        </dl>
        {user?.role === 'CUSTOMER'
          ? <button className="button button-primary" type="button" onClick={() => { addToCart(product.id); setNotice(`${product.name} added to your enquiry list.`); }}>Add to enquiry</button>
          : <Link className="button button-primary" to="/login">Sign in to enquire</Link>}
        {notice && <p className="form-success" role="status">{notice}</p>}
      </div>
    </div>
  </section>;
};

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const content = <div className="portal-page"><ProductDetailsContent id={id} /></div>;

  return user?.role === 'CUSTOMER'
    ? <CustomerLayout>{content}</CustomerLayout>
    : <PublicLayout mainClassName="public-catalog-container">{content}</PublicLayout>;
};
