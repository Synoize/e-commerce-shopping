import { Facebook, Instagram, Linkedin, Twitter, Youtube } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="w-full max-w-[1920px] mx-auto bg-primary px-4 sm:px-6 lg:px-10 border-t">
      {/* Main Footer Links */}
      <div className="py-10 sm:py-14 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[1.3fr_200px_200px_1fr] gap-10 xl:gap-14">

        {/* Brand */}
        <div>
          <div className="flex items-center gap-1 text-2xl font-black tracking-tight mb-5">
            <span className="text-slate-955 font-extrabold bg-white px-2.5 py-0.5 rounded-lg font-display">Keep</span>
            <span className="text-slate-900 font-extrabold">it</span>
          </div>

          <p className="text-slate-800 text-sm leading-7 max-w-sm">
            A curated boutique of state-of-the-art consumer technology,
            audio accessories, and premium workspace assets delivered
            to your doorstep in minutes.
          </p>
        </div>

        {/* Products */}
        <div>
          <h4 className="text-black font-medium text-sm uppercase tracking-wider mb-5">
            Product Catalog
          </h4>

          <ul className="space-y-3">
            <li>
              <Link
                to="/products?category=audio"
                className="text-slate-800 hover:text-secondary transition-colors text-sm"
              >
                Premium Audio
              </Link>
            </li>

            <li>
              <Link
                to="/products?category=wearables"
                className="text-slate-800 hover:text-secondary transition-colors text-sm"
              >
                Smart Wearables
              </Link>
            </li>

            <li>
              <Link
                to="/products?category=desk"
                className="text-slate-800 hover:text-secondary transition-colors text-sm"
              >
                Office & Desk Setups
              </Link>
            </li>

            <li>
              <Link
                to="/products?category=tech"
                className="text-slate-800 hover:text-secondary transition-colors text-sm"
              >
                Smartphones & Gadgets
              </Link>
            </li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="text-black font-medium text-sm uppercase tracking-wider mb-5">
            Help & Support
          </h4>

          <ul className="space-y-3">
            <li>
              <Link
                to="/profile"
                className="text-slate-800 hover:text-secondary transition-colors text-sm"
              >
                Track Current Order
              </Link>
            </li>

            <li>
              <Link
                to="/profile"
                className="text-slate-800 hover:text-secondary transition-colors text-sm"
              >
                Manage Addresses
              </Link>
            </li>

            <li>
              <Link
                to="/products"
                className="text-slate-800 hover:text-secondary transition-colors text-sm"
              >
                Refund Policies
              </Link>
            </li>

            <li>
              <Link
                to="/products"
                className="text-slate-800 hover:text-secondary transition-colors text-sm"
              >
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="text-black font-medium text-sm uppercase tracking-wider mb-5">
            Stay Connected
          </h4>

          <p className="text-slate-800 text-sm leading-7 mb-5">
            Subscribe to receive early releases, exclusive discount
            codes, and tech articles.
          </p>

          <div className="flex flex-row gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 h-11 rounded-lg border border-slate-200 px-4 text-sm outline-none focus:border-secondary"
            />

            <button className="h-11 px-6 rounded-lg bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold transition">
              Join
            </button>
          </div>
        </div>

      </div>

      {/* Copyright Bar */}
      <div className="border-t pt-6 text-slate-800 text-sm pb-20 md:pb-6">
        <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Keepit Tech. All rights reserved.</p>
          <div className="flex items-center gap-4 text-slate-100">
            <a href="https://instagram.com/yourusername"
              target="_blank"
              rel="noopener noreferrer">
              <Instagram size={18} strokeWidth={1} className='hover:text-secondary transition-all' />
            </a>

            <a href="https://facebook.com/yourusername"
              target="_blank"
              rel="noopener noreferrer">
              <Facebook size={18} strokeWidth={1} className='hover:text-secondary transition-all' />
            </a>

            <a href="https://x.com/yourusername"
              target="_blank"
              rel="noopener noreferrer">
              <Twitter size={18} strokeWidth={1} className='hover:text-secondary transition-all' />
            </a>

            <a href="https://linkedin.com/in/yourusername"
              target="_blank"
              rel="noopener noreferrer">
              <Linkedin size={18} strokeWidth={1} className='hover:text-secondary transition-all' />
            </a>

            <a href="https://youtube.com/yourusername"
              target="_blank"
              rel="noopener noreferrer">
              <Youtube size={18} strokeWidth={1} className='hover:text-secondary transition-all' />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
