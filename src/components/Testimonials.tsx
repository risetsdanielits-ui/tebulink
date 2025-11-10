'use client';

import { useState } from 'react';

export default function Testimonials() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  
  const testimonials = [
    {
      id: 1,
      name: 'John Doe',
      role: 'Sugarcane Farmer',
      location: 'East Java, Indonesia',
      content: 'Tebulink has completely transformed how I manage my sugarcane farm. The disease detection is incredibly accurate and has helped me save my crops from potential disasters.',
      avatar: '/images/avatar-1.jpg'
    },
    {
      id: 2,
      name: 'Sarah Johnson',
      role: 'Agricultural Engineer',
      location: 'Central Java, Indonesia',
      content: 'As an agricultural consultant, I recommend Tebulink to all my clients. The AI technology is impressive and the recommendations are always spot on.',
      avatar: '/images/avatar-2.jpg'
    },
    {
      id: 3,
      name: 'Ahmad Fauzi',
      role: 'Farm Owner',
      location: 'Lampung, Indonesia',
      content: 'The mobile app is so easy to use. I can take a picture of my sugarcane and get instant analysis even when I\'m in the middle of the field. Game changer!',
      avatar: '/images/avatar-3.jpg'
    }
  ];

  return (
    <div id="testimonials" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-dark mb-4">What Farmers Are Saying</h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">Join thousands of farmers who trust Tebulink for their sugarcane farming needs.</p>
        </div>

        <div className="relative max-w-4xl mx-auto">
          {/* Testimonial cards */}
          <div className="relative h-80 overflow-hidden">
            {testimonials.map((testimonial, index) => (
              <div 
                key={testimonial.id}
                className={`absolute inset-0 transition-opacity duration-500 ${activeTestimonial === index ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                data-aos="fade-up"
                data-aos-delay={index * 100}
              >
                <div className="bg-gray-50 rounded-2xl p-8 h-full">
                  <div className="flex items-center mb-6">
                    <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold text-xl">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div className="ml-4">
                      <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                      <p className="text-sm text-gray-600">{testimonial.role} • {testimonial.location}</p>
                    </div>
                  </div>
                  <blockquote className="text-lg text-gray-700 italic">"{testimonial.content}"</blockquote>
                </div>
              </div>
            ))}
          </div>
          
          {/* Navigation dots */}
          <div className="flex justify-center mt-8 space-x-2">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveTestimonial(index)}
                className={`w-3 h-3 rounded-full transition-colors ${activeTestimonial === index ? 'bg-primary' : 'bg-gray-300'}`}
                aria-label={`View testimonial ${index + 1}`}
              />
            ))}
          </div>
          
          {/* Navigation arrows */}
          <button 
            onClick={() => setActiveTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
            className="absolute left-0 top-1/2 -translate-y-1/2 -ml-4 p-2 rounded-full bg-white shadow-md text-gray-600 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            aria-label="Previous testimonial"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
            </svg>
          </button>
          <button 
            onClick={() => setActiveTestimonial((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))}
            className="absolute right-0 top-1/2 -translate-y-1/2 -mr-4 p-2 rounded-full bg-white shadow-md text-gray-600 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            aria-label="Next testimonial"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
            </svg>
          </button>
        </div>
        
        {/* Logos of partners or featured in */}
        <div className="mt-16">
          <p className="text-center text-sm font-semibold text-gray-500 uppercase tracking-wider mb-8">Trusted by leading agricultural institutions</p>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-center">
                <div className="h-12 w-32 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                  Logo {i}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
