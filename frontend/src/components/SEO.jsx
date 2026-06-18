import React from 'react';
import { Helmet } from 'react-helmet-async';

const SEO = ({ title, description, keywords }) => {
  const defaultTitle = 'AirBebin | Premium E-Commerce Tech Store';
  const defaultDescription = 'Shop the latest premium electronics, high-end acoustics, smart wear, and flagship mobile devices at AirBebin. Secure payments, fast shipping.';
  const defaultKeywords = 'electronics, gadgets, headphones, smartphones, smartwatches, premium tech, sound systems';

  return (
    <Helmet>
      <title>{title ? `${title} | AirBebin` : defaultTitle}</title>
      <meta name="description" content={description || defaultDescription} />
      <meta name="keywords" content={keywords || defaultKeywords} />
      
      {/* Open Graph / Facebook Meta Tags */}
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title ? `${title} | AirBebin` : defaultTitle} />
      <meta property="og:description" content={description || defaultDescription} />
      
      {/* Twitter Card Meta Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title ? `${title} | AirBebin` : defaultTitle} />
      <meta name="twitter:description" content={description || defaultDescription} />
    </Helmet>
  );
};

export default SEO;
