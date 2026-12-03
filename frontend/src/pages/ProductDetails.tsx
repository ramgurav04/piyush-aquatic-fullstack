import React, { useState } from 'react';
import { ArrowLeft, Fish } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { CustomerLayout } from '@/layouts/CustomerLayout';
import { PublicFooter } from '@/components/PublicFooter';
import { PublicNavbar } from '@/components/PublicNavbar';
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

  return <section className="management-panel">
    <Link className="back-link" to="/products"><ArrowLeft size={16} /> Fish collection</Link>
    <div className="fish-grid" style={{ alignItems: 'start', marginTop: '1.5rem' }}>
      <img src={product.imageUrl} alt={product.name} style={{ width: '100%', borderRadius: '1rem', objectFit: 'cover' }} />
      <div>
        <span className="eyebrow">{product.category}</span>
        <h1>{product.name}</h1>
        <p><i>{product.scientificName}</i></p>
        <p>{product.description}</p>
        <p><b>{product.availability}</b></p>
        <p>{product.demoPriceLabel}</p>
        {product.careLevel && <p>Care: {product.careLevel}</p>}
        {product.tempRangeCelsius && <p>Temperature: {product.tempRangeCelsius}</p>}
        {product.phRange && <p>pH: {product.phRange}</p>}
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
    : <div className="site-shell"><PublicNavbar /><main className="public-catalog-container">{content}</main><PublicFooter /></div>;
};
