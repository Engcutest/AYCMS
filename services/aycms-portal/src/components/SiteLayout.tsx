import type { MouseEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@fluentui/react-components';
import { ArrowRight20Regular, PersonCircle20Regular } from '@fluentui/react-icons';

const navItems = [
  { to: '/', label: 'Overview', end: true },
  { to: '/register', label: 'Registration' },
  { to: '/payment/status', label: 'Payment status' },
];

export function SiteLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const authRoute = location.pathname.startsWith('/attendee/');
  const go = (to: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(to);
  };
  return (
    <div className="site-frame">
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="AYCMS 2027 home">
            <img src="/assets/iayl-logo.jpeg" alt="International Assembly of Youth Leaders" />
            <span className="brand-copy">
              <strong>AYCMS <span>2027</span></strong>
              <small>African Youth Changemakers Summit</small>
            </span>
          </Link>
          {!authRoute && (
            <nav className="main-nav" aria-label="Main navigation">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end}>{item.label}</NavLink>
              ))}
            </nav>
          )}
          <div className="header-actions">
            {!authRoute && <Button as="a" href="/attendee/login" onClick={go('/attendee/login')} appearance="subtle" icon={<PersonCircle20Regular />}>Attendee sign in</Button>}
            <Button as="a" href="/register" onClick={go('/register')} appearance="primary" icon={<ArrowRight20Regular />} iconPosition="after">Create account</Button>
          </div>
        </div>
      </header>
      <main className="page-main"><Outlet /></main>
      <footer className="site-footer">
        <div className="footer-inner">
          <span>© 2027 International Assembly of Youth Leaders</span>
          <span>Built for young people creating lasting change.</span>
        </div>
      </footer>
    </div>
  );
}
