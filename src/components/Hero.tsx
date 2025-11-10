'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';

export default function Hero() {
  const { data: session } = useSession();

  return (
    <div className="relative min-h-screen flex items-center w-full overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-fixed"
        style={{
          backgroundImage: 'url(/header_tebulink_hero.png)',
        }}
      />
      
      {/* Gradient Overlay */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to right, rgba(17, 24, 39, 0.9) 0%, rgba(17, 24, 39, 0.7) 50%, rgba(17, 24, 39, 0.4) 100%)',
        }}
      />
      
      {/* Content */}
      <div className="relative z-10 w-full">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-32 sm:py-40">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl tracking-tight font-extrabold text-white sm:text-5xl md:text-6xl">
              <span className="block xl:inline">Revolutionizing</span>{' '}
              <span className="block text-primary xl:inline">Sugarcane Farming</span>{' '}
              <span className="block xl:inline">with AI Technology</span>
            </h1>
            <p className="mt-3 max-w-md mx-auto text-lg text-gray-300 sm:text-xl md:mt-5 md:max-w-3xl">
              Detect and manage sugarcane diseases in real-time with our AI-powered solution. 
              Optimize your yield and minimize losses through precise, instant disease detection.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-6">
              {!session ? (
                <>
                  <div className="rounded-md shadow">
                    <Link 
                      href="/auth/signin"
                      className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary hover:bg-primary-dark md:py-4 md:text-lg md:px-10 transition-colors duration-200"
                    >
                      Try Tebulink Free
                    </Link>
                  </div>
                  <div className="rounded-md shadow">
                    <a 
                      href="#how-it-works" 
                      className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-primary bg-white hover:bg-gray-50 md:py-4 md:text-lg md:px-10 transition-colors duration-200"
                    >
                      See How It Works
                    </a>
                  </div>
                </>
              ) : (
                <div className="rounded-md shadow">
                  <Link 
                    href="/dashboard"
                    className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary hover:bg-primary-dark md:py-4 md:text-lg md:px-10 transition-colors duration-200"
                  >
                    Go to Dashboard
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
