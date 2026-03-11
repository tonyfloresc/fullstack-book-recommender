
import './HomePage.css';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';

export default function HomePage() {
  return (
    <main className="home-wrap">
      {/* Imagen "BookFinder" */}
      <section className="cover">
        <LazyLoadImage
          className="cover-img"
          src="/bookfindercoverimage.jpeg"
          alt="Book Finder Cover"
          effect="blur"
          width="100%"
        />
        <div className="title-overlay">BookFinder</div>
      </section>

      {/* Descripción */}
      <p className="app-desc" aria-label="Application Description">
        An app to discover, explore, and recommend books tailored to your reading preferences.
      </p>

      {/* Contacto */}
      <section className="contact" aria-label="Contact Information">
        <div className="contact-title">Contact Us</div>
        <div>
          Email:{' '}
          <a href="mailto:example@example.com">example@example.com</a>
        </div>
        <div>
          Phone: <a href="tel:1234567890">123-456-7890</a>
        </div>
      </section>
    </main>
  );
}