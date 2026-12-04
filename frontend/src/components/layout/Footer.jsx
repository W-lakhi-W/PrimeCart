import { Link } from "react-router-dom";
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaGithub,
} from "react-icons/fa";
import Tooltip from "../common/Tooltip";

const Footer = () => {
  return (
    <footer className="bg-sidebar text-on-strong mt-16">
      <div className="max-w-7xl mx-auto px-6 py-12">

        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Logo */}

          <div>

            <h2 className="text-3xl font-bold text-brand-text">
              PrimeCart
            </h2>

            <p className="text-content-subtle mt-4">
              Modern React E-Commerce application with
              responsive design and smooth shopping experience.
            </p>

          </div>

          {/* Quick Links */}

          <div>

            <h3 className="text-xl font-semibold mb-4">
              Quick Links
            </h3>

            <ul className="space-y-3">

              <li>
                <Link to="/" className="hover:text-brand-text">
                  Home
                </Link>
              </li>

              <li>
                <Link to="/products" className="hover:text-brand-text">
                  Products
                </Link>
              </li>

              <li>
                <Link to="/cart" className="hover:text-brand-text">
                  Cart
                </Link>
              </li>

              <li>
                <Link to="/wishlist" className="hover:text-brand-text">
                  Wishlist
                </Link>
              </li>

            </ul>

          </div>

          {/* Customer */}

          <div>

            <h3 className="text-xl font-semibold mb-4">
              Customer
            </h3>

            <ul className="space-y-3">

              <li>Privacy Policy</li>

              <li>Terms & Conditions</li>

              <li>Support</li>

              <li>Help Center</li>

            </ul>

          </div>

          {/* Social */}

          <div>

            <h3 className="text-xl font-semibold mb-4">
              Follow Us
            </h3>

            <div className="flex gap-4 text-2xl">

              <Tooltip content="Facebook">
                <a href="#" aria-label="Facebook">
                  <FaFacebook aria-hidden="true" />
                </a>
              </Tooltip>

              <Tooltip content="Instagram">
                <a href="#" aria-label="Instagram">
                  <FaInstagram aria-hidden="true" />
                </a>
              </Tooltip>

              <Tooltip content="LinkedIn">
                <a href="#" aria-label="LinkedIn">
                  <FaLinkedin aria-hidden="true" />
                </a>
              </Tooltip>

              <Tooltip content="GitHub">
                <a href="#" aria-label="GitHub">
                  <FaGithub aria-hidden="true" />
                </a>
              </Tooltip>

            </div>

          </div>

        </div>

        <hr className="my-8 border-sidebar-divider/20" />

        <p className="text-center text-content-subtle">
          © 2026 PrimeCart. All Rights Reserved.
        </p>

      </div>
    </footer>
  );
};

export default Footer;