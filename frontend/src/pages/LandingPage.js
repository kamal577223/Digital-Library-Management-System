import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
// --- 1. Import all needed icons ---
import { BookOpen, Search, Users, Star, CheckCircle, Book, Library } from 'lucide-react';
// --- 2. Import our new components ---
import AnimatedCounter from '../components/AnimatedCounter';
import FAQItem from '../components/FAQItem';

// (Animation variants code is the same)
const titleVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5 }
  }
};
const gridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2 
    }
  }
};
const cardVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.4 }
  }
};


const LandingPage = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* --- Hero Section (with Video) --- */}
      <section className="hero-section">
        <video 
          id="hero-video" 
          autoPlay 
          loop 
          muted 
          playsInline
          src="/4873465-uhd_4096_2160_25fps.mp4" 
        >
          Your browser does not support the video tag.
        </video>
        <div className="hero-overlay"></div>
        
        <div className="hero-content">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Welcome to the Digital Library
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            Your one-stop solution for managing, discovering, and borrowing books. 
            Built with modern technology for a seamless experience.
          </motion.p>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <Link to="/signup" className="hero-button-primary">Get Started</Link>
            <Link to="/login" className="hero-button-secondary">Login</Link>
          </motion.div>
        </div>
      </section>

      {/* --- Features Section --- */}
      <section className="features-section">
        <motion.h2
          variants={titleVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.8 }}
        >
          Features
        </motion.h2>
        <motion.div 
          className="features-grid"
          variants={gridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <motion.div className="feature-card" variants={cardVariants}>
            <Search size={48} color="#007bff" />
            <h3>Discover Books</h3>
            <p>Easily search and browse our extensive catalog by title, author, or publisher.</p>
          </motion.div>
          <motion.div className="feature-card" variants={cardVariants}>
            <BookOpen size={48} color="#007bff" />
            <h3>Easy Borrowing</h3>
            <p>Registered users can instantly borrow and return books with a single click.</p>
          </motion.div>
          <motion.div className="feature-card" variants={cardVariants}>
            <Users size={48} color="#007bff" />
            <h3>Admin Powered</h3>
            <p>A powerful admin dashboard to manage books, authors, and user transactions.</p>
          </motion.div>
        </motion.div>
      </section>

      {/* --- "Stats" Section --- */}
      <section className="stats-section">
        <div className="stats-grid">
          <div className="stat-item">
            <Book size={48} />
            <span className="stat-number">
              <AnimatedCounter from={1000} to={1247} />
            </span>
            <span className="stat-label">Total Books</span>
          </div>
          <div className="stat-item">
            <Library size={48} />
            <span className="stat-number">
              <AnimatedCounter from={1000} to={1834} />
            </span>
            <span className="stat-label">Books Borrowed</span>
          </div>
          <div className="stat-item">
            <Users size={48} />
            <span className="stat-number">
              <AnimatedCounter from={1000} to={1052} />
            </span>
            <span className="stat-label">Registered Members</span>
          </div>
        </div>
      </section>

      {/* --- "How It Works" Section --- */}
      <section className="how-it-works-section">
        <motion.h2
          variants={titleVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.8 }}
        >
          Get Started in 3 Easy Steps
        </motion.h2>
        <motion.div 
          className="how-it-works-grid"
          variants={gridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <motion.div className="step-card" variants={cardVariants}>
            <div className="icon-wrapper"><CheckCircle size={36} /></div>
            <h3>1. Register</h3>
            <p>Create a free account in under 60 seconds to get started.</p>
          </motion.div>
          <motion.div className="step-card" variants={cardVariants}>
            <div className="icon-wrapper"><Search size={36} /></div>
            <h3>2. Discover & Borrow</h3>
            <p>Browse our collection and borrow any available book with one click.</p>
          </motion.div>
          <motion.div className="step-card" variants={cardVariants}>
            <div className="icon-wrapper"><BookOpen size={36} /></div>
            <h3>3. Read & Return</h3>
            <p>Enjoy your book and return it from your dashboard when you're done.</p>
          </motion.div>
        </motion.div>
      </section>

      {/* --- "Testimonials" Section (UPDATED) --- */}
      <section className="testimonials-section">
        <motion.h2
          variants={titleVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.8 }}
        >
          What Our Members Say
        </motion.h2>
        <motion.div 
          className="testimonials-grid"
          variants={gridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {/* --- CARD 1 (Updated Structure) --- */}
          <motion.div className="testimonial-card" variants={cardVariants}>
            {/* 1. Book Cover Image */}
            <div className="testimonial-book-cover">
              <img src="https://cdn01.sapnaonline.com/product_media/9789369893416/md_9789369893416_291020251413671.jpg" alt="Book Cover" />
            </div>
            {/* 2. Review Body (Avatar + Content) */}
            <div className="testimonial-review-body">
              <div className="testimonial-avatar">
                <img src="https://placehold.co/60x60/007bff/ffffff?text=KK" alt="User Kamal K." />
              </div>
              <div className="testimonial-content">
                <div className="stars">
                  <Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} />
                </div>
                <p className="quote">"This is the best library platform I've ever used. So intuitive and the 3D design is beautiful!"</p>
                <p className="author">- Kamal K., User</p>
              </div>
            </div>
          </motion.div> 
          {/* --- ^^^ THIS IS THE CORRECTED TAG ^^^ --- */}

          {/* --- CARD 2 (Updated Structure) --- */}
          <motion.div className="testimonial-card" variants={cardVariants}>
            {/* 1. Book Cover Image */}
            <div className="testimonial-book-cover">
              <img src="https://cdn01.sapnaonline.com/product_media/9780008629243/md_9780008629243_281020251228963.jpg" alt="Book Cover" />
            </div>
            {/* 2. Review Body (Avatar + Content) */}
            <div className="testimonial-review-body">
              <div className="testimonial-avatar">
                <img src="https://placehold.co/60x60/2c3e50/ffffff?text=PS" alt="User Priya S." />
              </div>
              <div className="testimonial-content">
                <div className="stars">
                  <Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} />
                </div>
                <p className="quote">“There’s something special about picking up good books from the library—like carrying home little bundles of adventure, wisdom, and calm. Each one feels like a quiet conversation waiting to happen.”</p>
                <p className="author">- Priya S., User</p>
              </div>
            </div>
          </motion.div>

          {/* --- CARD 3 (Updated Structure) --- */}
          <motion.div className="testimonial-card" variants={cardVariants}>
            {/* 1. Book Cover Image */}
            <div className="testimonial-book-cover">
              <img src="https://cdn01.sapnaonline.com/product_media/9789370897540/md_9789370897540_131020251339290.jpg" alt="Book Cover" />
            </div>
            {/* 2. Review Body (Avatar + Content) */}
            <div className="testimonial-review-body">
              <div className="testimonial-avatar">
                <img src="https://placehold.co/60x60/e67e22/ffffff?text=DR" alt="User David R." />
              </div>
              <div className="testimonial-content">
                <div className="stars">
                  <Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star fill="currentColor" size={20} /><Star size={20} />
                </div>
                <p className="quote">"I love being able to see all the publisher and author details before I borrow. Highly recommend."</p>
                <p className="author">- David R., User</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* --- "FAQ" Section --- */}
      <section className="faq-section">
        <motion.h2
          variants={titleVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.8 }}
        >
          Frequently Asked Questions
        </motion.h2>
        <div className="faq-container">
          <FAQItem
            question="How many books can I borrow at one time?"
            answer="As a registered user, you can borrow up to three (3) books at a time. This ensures everyone has fair access to our collection."
          />
          <FAQItem
            question="What is the standard borrowing period?"
            answer="The standard borrowing period is 7 days. You can see the exact due date for each book on your 'My Books' page."
          />
          <FAQItem
            question="What happens if I return a book late?"
            answer="Currently, we do not charge late fees. However, your account may be temporarily suspended from borrowing new books until all overdue items are returned."
          />
          <FAQItem
            question="How do I find a specific book?"
            answer="Once logged in, you can use the Live Search bar on your Home page. You can search by book title, author name, or publisher name to see instant results."
          />
          <FAQItem
            question="Who is the 'Admin'?"
            answer="The Admin is a special user role (like a librarian) with full access to the system. Admins can add new books, manage the author and publisher catalog, and view all user transactions."
          />
        </div>
      </section>

      {/* --- "Call to Action" (CTA) Section --- */}
      <section className="cta-section">
        <motion.h2
          variants={titleVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.8 }}
        >
          Ready to Start Your Next Chapter?
        </motion.h2>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.5 }}
        >
          <Link to="/signup" className="hero-button-primary" style={{ fontSize: '1.2rem', padding: '15px 30px' }}>
            Sign Up Now
          </Link>
        </motion.div>
      </section>

    </motion.div>
  );
};

export default LandingPage;

