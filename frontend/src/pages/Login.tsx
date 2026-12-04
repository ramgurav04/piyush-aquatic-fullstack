import React, { useEffect, useState } from 'react';
import { ArrowRight, Building2, Eye, EyeOff, Fish, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { PublicNavbar } from '../components/PublicNavbar';
import { PublicFooter } from '../components/PublicFooter';
import { apiConfig } from '../services/apiConfig';
import { ThemeToggle } from '../components/ThemeToggle';
import type { CustomerAccountType, UserRole } from '../types/user';

interface LoginProps {
  managementRole?: Extract<UserRole, 'ADMIN' | 'STAFF'>;
  customerType?: CustomerAccountType;
}

const routeForRole = (role: string) => role === 'ADMIN' ? '/admin' : role === 'STAFF' ? '/staff' : '/customer';

export const Login: React.FC<LoginProps> = ({ managementRole, customerType }) => {
  const management = Boolean(managementRole);
  const chooseCustomerType = !management && !customerType;
  const { authenticate, user, authError } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) navigate(routeForRole(user.role), { replace: true });
  }, [navigate, user]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const signedInUser = await authenticate(identifier, password, {
        management,
        ...(managementRole ? { requiredRole: managementRole } : {}),
        ...(customerType ? { requiredAccountType: customerType } : {}),
      });
      navigate(routeForRole(signedInUser.role), { replace: true });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (chooseCustomerType) {
    return (
      <div className="site-shell">
        <PublicNavbar />
        <main className="auth-page">
          <section className="auth-card">
            <div className="auth-card-top"><Link className="auth-brand" to="/"><span className="brand-mark"><Fish size={23} /></span><span>Piyush <b>Aquatic</b></span></Link><ThemeToggle /></div>
            <span className="eyebrow">CUSTOMER PORTAL</span>
            <h1>Welcome to Piyush Aquatic</h1>
            <p className="auth-subtitle">Choose the type of customer account you want to sign in to.</p>
            <div className="management-login-options">
              <Link className="management-login-option" to="/login/individual">
                <span className="management-login-icon admin"><UserRound size={21} /></span>
                <span><b>Individual customer</b><small>For your home aquarium and personal enquiries</small></span>
                <ArrowRight size={17} />
              </Link>
              <Link className="management-login-option" to="/login/business">
                <span className="management-login-icon staff"><Building2 size={21} /></span>
                <span><b>Business customer</b><small>For aquarium shops and wholesale enquiries</small></span>
                <ArrowRight size={17} />
              </Link>
            </div>
            <p className="auth-switch">New to Piyush Aquatic? <Link to="/signup">Create a customer account</Link></p>
          </section>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="site-shell">
      {!management && <PublicNavbar />}
      <main className="auth-page">
        <section className="auth-card">
          <div className="auth-card-top"><Link className="auth-brand" to="/"><span className="brand-mark"><Fish size={23} /></span><span>Piyush <b>Aquatic</b></span></Link><ThemeToggle /></div>
          <span className="eyebrow">{management ? 'RESTRICTED FARM ACCESS' : 'CUSTOMER PORTAL'}</span>
          <h1>{managementRole ? `${managementRole === 'ADMIN' ? 'Administrator' : 'Staff'} sign in` : `${customerType === 'BUSINESS' ? 'Business' : 'Individual'} customer sign in`}</h1>
          <p className="auth-subtitle">{management ? `Sign in to the ${managementRole === 'ADMIN' ? 'administrator' : 'staff'} workspace with your authorized farm account.` : 'Sign in with the email address and password for your customer account.'}</p>
          <form onSubmit={handleSubmit} className="form-stack">
            <label className="field-label">{management ? 'Username' : 'Email address'}
              <span className="input-wrap">{management ? <UserRound size={17} /> : <Mail size={17} />}<input type={management ? 'text' : 'email'} autoComplete={management ? 'username' : 'email'} required value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder={management ? 'Enter your username' : 'you@example.com'} /></span>
            </label>
            <label className="field-label">Password
              <span className="input-wrap"><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" /><button className="password-toggle" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
            </label>
            {(error || (management && authError)) && <p className="form-error" role="alert">{error || authError}</p>}
            <div className="forgot-row"><span>Use your registered email and password.</span><Link to="/password-recovery">Forgot password?</Link></div>
            <button type="submit" className="button button-primary auth-submit" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : 'Sign in'}</button>
          </form>
          {!management && <p className="auth-switch">Wrong account type? <Link to="/login">Choose Individual or Business</Link></p>}
          {managementRole && apiConfig.isMockMode && <p className="demo-credentials"><b>{managementRole === 'ADMIN' ? 'Administrator' : 'Staff'} development demo</b><br />{managementRole === 'ADMIN' ? 'admin@piyushaquatic.com / AdminDemo123!' : 'staff@piyushaquatic.com / StaffDemo123!'}</p>}
          {!management && apiConfig.isMockMode && <p className="demo-credentials"><b>{customerType === 'BUSINESS' ? 'Business' : 'Individual'} customer demo</b><br />{customerType === 'BUSINESS' ? 'business@piyushaquatic.com' : 'individual@piyushaquatic.com'} / CustomerDemo123!</p>}
          {management && <p className="auth-switch"><Link to="/management/login">Choose another farm sign-in</Link></p>}
          <p className="auth-disclaimer">{management && !apiConfig.isMockMode ? 'Farm access is verified by the Spring Boot backend. Passwords are never stored in the browser.' : !management && !apiConfig.isMockMode ? 'Customer sign-in uses a secure server session. Email verification and password recovery are not currently available.' : 'Customer demo accounts use browser storage. Farm management access is verified by the Spring Boot backend when API mode is enabled.'}</p>
        </section>
      </main>
      {!management && <PublicFooter />}
    </div>
  );
};
