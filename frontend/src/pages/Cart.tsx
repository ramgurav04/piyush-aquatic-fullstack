import React, { useState } from 'react';
import { ArrowLeft, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCommerce } from '../hooks/useCommerce';
import { fishService } from '@/services';
import { getServiceErrorMessage } from '@/services/http/errorMessage';

export const Cart: React.FC = () => {
  const { cart, setQuantity, removeFromCart, placeEnquiry } = useCommerce();
  const { user } = useAuth();
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const catalogQuery = useQuery({ queryKey: ['catalog'], queryFn: () => fishService.getCatalog() });
  const catalog = catalogQuery.data ?? [];
  const items = cart.map((item) => ({
    ...item,
    fish: catalog.find((fish) => fish.id === item.fishId || fish.speciesId === item.fishId),
  })).filter((item) => item.fish);
  const unavailableItems = cart.filter((item) =>
    !catalog.some((fish) => fish.id === item.fishId || fish.speciesId === item.fishId)
  );
  const submitEnquiry = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || items.length === 0) return;
    setIsSubmitting(true);
    try {
      await placeEnquiry(user.id, note);
      setSubmitted(true);
      setError('');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to submit your enquiry.');
    } finally {
      setIsSubmitting(false);
    }
  };
  if (submitted) return <div className="portal-page"><section className="confirmation-card"><span className="confirmation-mark"><ShoppingCart size={27} /></span><span className="eyebrow">ENQUIRY SUBMITTED</span><h1>Thanks for your enquiry.</h1><p>Your request is recorded as an enquiry, not a paid or confirmed order. The farm can follow up with you about availability and pricing.</p><div className="confirmation-actions"><Link className="button button-primary" to="/customer/orders">View enquiry history</Link><Link className="button button-outline" to="/catalog">Back to collection</Link></div></section></div>;
  return <div className="portal-page">
    <div className="portal-page-title"><Link className="back-link" to="/catalog"><ArrowLeft size={16} /> Collection</Link><h1>Your enquiry list</h1><p>Review your selections and send an enquiry to Piyush Aquatic.</p></div>
    {catalogQuery.isLoading ? <p className="admin-table-message" role="status">Loading your selected fish…</p>
      : catalogQuery.error ? <p className="form-error" role="alert">{getServiceErrorMessage(catalogQuery.error)}</p>
        : items.length ? <div className="cart-layout"><section className="cart-items">{unavailableItems.length > 0 && <div className="form-error cart-validation" role="alert">{unavailableItems.length} selected item(s) are no longer in the catalog. Remove unavailable items before submitting.<button type="button" className="text-button" onClick={() => unavailableItems.forEach((item) => removeFromCart(item.fishId))}>Remove unavailable items</button></div>}{items.map(({ fishId, quantity, fish }) => fish && <article className="cart-item" key={fishId}><img src={fish.imageUrl} alt="" /><div className="cart-item-info"><h3>{fish.name}</h3><span>{fish.availability}</span><small>{fish.demoPriceLabel}</small></div><div className="quantity-control"><button type="button" aria-label={`Decrease ${fish.name} quantity`} onClick={() => setQuantity(fishId, quantity - 1)}><Minus size={14} /></button><span>{quantity}</span><button type="button" aria-label={`Increase ${fish.name} quantity`} onClick={() => setQuantity(fishId, quantity + 1)}><Plus size={14} /></button></div><button type="button" className="remove-button" aria-label={`Remove ${fish.name}`} onClick={() => removeFromCart(fishId)}><Trash2 size={17} /></button></article>)}</section><form className="checkout-card" onSubmit={submitEnquiry}><span className="eyebrow">{user?.accountType === 'BUSINESS' ? 'WHOLESALE ENQUIRY' : 'CUSTOMER ENQUIRY'}</span><h2>Request details</h2><p>This submits an enquiry only. No payment or confirmed order is created.</p><label className="field-label">Notes for the farm <span className="optional">(optional)</span><textarea rows={4} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Questions, preferred size, or other details" /></label><div className="checkout-summary"><span>Fish types</span><b>{items.length}</b><span>Quantity requested</span><b>{items.reduce((sum, item) => sum + item.quantity, 0)}</b><span>Price</span><b>To be confirmed</b></div>{error && <p className="form-error" role="alert">{error}</p>}<button type="submit" className="button button-primary auth-submit" disabled={isSubmitting || unavailableItems.length > 0}>{isSubmitting ? 'Submitting…' : 'Submit enquiry'}</button><small>No payment details are collected.</small></form></div> : <div className="empty-panel cart-empty"><ShoppingCart size={27} /><b>{unavailableItems.length > 0 ? 'Some selected fish are no longer available' : 'Your enquiry list is empty'}</b><span>{unavailableItems.length > 0 ? 'Remove unavailable items to continue.' : 'Add fish from the collection to request more information.'}</span>{unavailableItems.length > 0 ? <button type="button" className="button button-outline" onClick={() => unavailableItems.forEach((item) => removeFromCart(item.fishId))}>Remove unavailable items</button> : <Link className="button button-primary" to="/catalog">Browse fish</Link>}</div>}
  </div>;
};
