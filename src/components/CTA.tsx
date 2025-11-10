'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';

export default function CTA() {
  const { data: session } = useSession();

  return (
    <div id="get-started" className="py-20 bg-primary text-white relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1332&q=80')] bg-cover bg-center"></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold sm:text-4xl" data-aos="fade-up">
            <span className="block">Ready to transform your</span>
            <span className="block">sugarcane farming?</span>
          </h2>
          <p className="mt-4 text-xl text-primary-100 max-w-3xl mx-auto" data-aos="fade-up" data-aos-delay="100">
            Join thousands of farmers who are already using Tebulink to protect their crops and increase yields.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4" data-aos="fade-up" data-aos-delay="200">
            {!session ? (
              <>
                <div className="rounded-md shadow">
                  <Link 
                    href="/auth/signin"
                    className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-primary bg-white hover:bg-gray-50 md:py-4 md:text-lg md:px-10 transition-colors duration-200"
                  >
                    Get Started Free
                  </Link>
                </div>
                <div className="rounded-md shadow">
                  <Link 
                    href="#contact"
                    className="w-full flex items-center justify-center px-8 py-3 border border-white text-base font-medium rounded-md text-white bg-transparent hover:bg-white/10 md:py-4 md:text-lg md:px-10 transition-colors duration-200"
                  >
                    Contact Sales
                  </Link>
                </div>
              </>
            ) : (
              <div className="rounded-md shadow">
                <Link 
                  href="/dashboard"
                  className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-primary bg-white hover:bg-gray-50 md:py-4 md:text-lg md:px-10 transition-colors duration-200"
                >
                  Go to Dashboard
                </Link>
              </div>
            )}
          </div>
          <p className="mt-4 text-sm text-primary-200" data-aos="fade-up" data-aos-delay="300">
            No credit card required • Cancel anytime
          </p>
        </div>
        
        {/* Stats */}
        <div className="mt-20 grid grid-cols-2 gap-8 md:grid-cols-4" data-aos="fade-up">
          {[
            { number: '95%', label: 'Accuracy Rate' },
            { number: '10K+', label: 'Farmers' },
            { number: '24/7', label: 'Support' },
            { number: '50K+', label: 'Plants Analyzed' }
          ].map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl font-extrabold">{stat.number}</div>
              <div className="mt-2 text-sm font-medium text-primary-200">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
