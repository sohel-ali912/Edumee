import { useState } from 'react';
import { Link } from 'react-router-dom';
import { assets } from '../../assets/assets';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className='bg-gray-900 md:px-36 text-left w-full mt-10'>
      <div className="flex flex-col md:flex-row items-start px-8 md:px-0 justify-center gap-10 md:gap-32 py-10 border-b border-white/30">
        <div className="flex flex-col md:items-start items-center w-full">
          <img src={assets.logo_dark} alt="Edumee logo" />
          <p className='mt-6 text-center md:text-left text-sm text-white/80'>
            Empowering learners worldwide with expert-led courses across software engineering, data science, design, and cybersecurity.
          </p>
        </div>

        <div className="flex flex-col md:items-start items-center w-full">
          <h2 className='font-semibold text-white mb-5'>Company</h2>
          <ul className='flex flex-col w-full justify-between text-sm text-white/80 md:space-y-2 items-center md:items-start'>
            <li><Link to="/" onClick={() => window.scrollTo(0, 0)}>Home</Link></li>
            <li><Link to="/course-list" onClick={() => window.scrollTo(0, 0)}>Courses</Link></li>
            <li><Link to="/my-enrollments" onClick={() => window.scrollTo(0, 0)}>My Enrollments</Link></li>
            <li><Link to="/educator" onClick={() => window.scrollTo(0, 0)}>Educator Dashboard</Link></li>
          </ul>
        </div>

        <div className="hidden md:flex flex-col items-start w-full">
          <h2 className='font-semibold text-white mb-5'>Subscribe to our newsletter</h2>
          <p className='text-sm text-white/80'>
            The latest news, articles, and resources, sent to your inbox weekly.
          </p>
          <form onSubmit={handleSubscribe} className="flex items-center gap-2 pt-4">
            <input
              className='border border-gray-500/30 bg-gray-800 text-gray-200 placeholder-gray-400 outline-none w-64 h-9 rounded px-3 text-sm'
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSubscribed(false);
              }}
              placeholder='Enter Your Email'
              required
            />
            <button type='submit' className='bg-blue-600 w-24 h-9 text-white rounded cursor-pointer hover:bg-blue-700'>
              Subscribe
            </button>
          </form>
          {subscribed && (
            <p className='text-xs text-emerald-400 mt-2'>Thanks for subscribing!</p>
          )}
        </div>
      </div>

      <p className='py-4 text-center text-xs md:text-sm text-white/60'>
        Copyright 2026 © Edumee. All Rights Reserved.
      </p>
    </footer>
  );
};

export default Footer;
